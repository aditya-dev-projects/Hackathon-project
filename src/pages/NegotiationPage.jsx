import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { supabase } from '../lib/supabase';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Sparkles, Check, X, ArrowRight, Loader2, TrendingUp, AlertCircle } from 'lucide-react';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function NegotiationPage() {
    const { id } = useParams(); // negotiation_id
    const { profile } = useAuth();
    const navigate = useNavigate();

    const [negotiation, setNegotiation] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // AI State
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiSuggestion, setAiSuggestion] = useState(null);
    const [aiError, setAiError] = useState("");
    
    // Custom Offer State
    const [customOffer, setCustomOffer] = useState("");
    const [showCustomInput, setShowCustomInput] = useState(false);

    useEffect(() => {
        fetchNegotiation();
    }, [id]);

    const fetchNegotiation = async () => {
        try {
            // Fetch negotiation with related product details
            // Adjust the select query based on your exact Supabase schema
            const { data, error } = await supabase
                .from('negotiations')
                .select(`
                    *,
                    product:products(id, name, price, min_price),
                    buyer:users!buyer_id(name),
                    farmer:users!farmer_id(name)
                `)
                .eq('id', id)
                .single();

            if (error) throw error;
            setNegotiation(data);
        } catch (err) {
            console.error("Error fetching negotiation:", err);
        } finally {
            setLoading(false);
        }
    };

    // STEP 3 & 4: Trigger AI Suggestion
    const handleAISuggestion = async () => {
        setIsAnalyzing(true);
        setAiError("");
        setAiSuggestion(null);
        setShowCustomInput(false);

        try {
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            
            const prompt = `
                You are an AI assistant helping farmers negotiate prices with buyers.
                
                RULES:
                1. Never suggest a price below the farmer's minimum price.
                2. Try to keep the counter price closer to the farmer's original price.
                3. Ensure the price is still attractive to the buyer.
                4. Aim to close the deal successfully.

                NEGOTIATION CONTEXT:
                - Product: ${negotiation.product.name}
                - Farmer Original Price: ₹${negotiation.product.price}
                - Farmer Minimum Acceptable Price: ₹${negotiation.product.min_price}
                - Buyer Offer Price: ₹${negotiation.current_offer}

                Return strictly in JSON format:
                {
                    "counter_price": number,
                    "reason": "string"
                }
            `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            
            // STEP 5: Parse Response
            const cleanJson = response.text().replace(/```json|```/g, "").trim();
            const suggestionData = JSON.parse(cleanJson);

            setAiSuggestion(suggestionData);

            // STEP 8: Store AI suggestion in Supabase for analytics (Optional)
            await supabase.from('ai_negotiation_logs').insert([{
                negotiation_id: id,
                original_price: negotiation.product.price,
                buyer_offer: negotiation.current_offer,
                suggested_price: suggestionData.counter_price,
                reason: suggestionData.reason
            }]);

        } catch (error) {
            console.error("Gemini AI Error:", error);
            // STEP 9: Error Handling
            setAiError("AI suggestion currently unavailable.");
        } finally {
            setIsAnalyzing(false); // STEP 10: Performance / UI Unblocking
        }
    };

    // STEP 7: Apply Counter Offer
    const sendCounterOffer = async (price) => {
        try {
            const { error } = await supabase
                .from('negotiations')
                .update({ 
                    current_offer: price,
                    status: 'countered_by_farmer',
                    last_updated_by: profile.id
                })
                .eq('id', id);

            if (error) throw error;
            
            // Refresh Data
            fetchNegotiation();
            setAiSuggestion(null);
            setShowCustomInput(false);
        } catch (err) {
            console.error("Failed to send counter offer:", err);
            alert("Failed to send offer. Try again.");
        }
    };

    const handleAction = async (actionType) => {
        try {
            const { error } = await supabase
                .from('negotiations')
                .update({ status: actionType })
                .eq('id', id);

            if (error) throw error;
            fetchNegotiation();
        } catch (err) {
            console.error(`Failed to ${actionType}:`, err);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    if (!negotiation) {
        return <div className="text-center py-20 text-gray-500">Negotiation not found.</div>;
    }

    const isFarmer = profile?.id === negotiation.farmer_id;
    const isActionable = negotiation.status === 'pending' || negotiation.status === 'countered_by_buyer';

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Negotiation: {negotiation.product.name}</h2>
                        <p className="text-sm text-gray-500">Buyer: {negotiation.buyer?.name}</p>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wide">
                        {negotiation.status.replace(/_/g, ' ')}
                    </span>
                </div>

                {/* Offer Details */}
                <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-xl text-center">
                        <p className="text-xs text-gray-500 font-medium uppercase mb-1">Listed Price</p>
                        <p className="text-lg font-bold text-gray-900">₹{negotiation.product.price}</p>
                    </div>
                    {isFarmer && (
                        <div className="bg-red-50 p-4 rounded-xl text-center">
                            <p className="text-xs text-red-500 font-medium uppercase mb-1">Your Min Price</p>
                            <p className="text-lg font-bold text-red-700">₹{negotiation.product.min_price}</p>
                        </div>
                    )}
                    <div className="bg-blue-50 p-4 rounded-xl text-center col-span-2">
                        <p className="text-xs text-blue-500 font-medium uppercase mb-1">Buyer's Current Offer</p>
                        <p className="text-3xl font-extrabold text-blue-700">₹{negotiation.current_offer}</p>
                    </div>
                </div>

                {/* Farmer Action Panel */}
                {isFarmer && isActionable && (
                    <div className="px-6 pb-6">
                        <div className="border-t border-gray-100 pt-6">
                            <h3 className="text-sm font-bold text-gray-900 mb-4">Respond to Offer</h3>
                            
                            {/* Primary Actions */}
                            <div className="flex flex-wrap gap-3 mb-6">
                                <button 
                                    onClick={() => handleAction('accepted')}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition"
                                >
                                    <Check className="h-5 w-5" /> Accept Offer
                                </button>
                                
                                <button 
                                    onClick={() => handleAction('rejected')}
                                    className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition"
                                >
                                    <X className="h-5 w-5" /> Reject Offer
                                </button>

                                {/* STEP 2: AI Suggestion Button */}
                                <button 
                                    onClick={handleAISuggestion}
                                    disabled={isAnalyzing}
                                    className="w-full md:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-3 px-6 rounded-xl font-medium flex items-center justify-center gap-2 transition disabled:opacity-70 shadow-md"
                                >
                                    {isAnalyzing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                                    {isAnalyzing ? "Analyzing Market..." : "AI Suggest Counter"}
                                </button>
                            </div>

                            {/* Error State */}
                            {aiError && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700">
                                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                                    <p className="text-sm">{aiError}</p>
                                </div>
                            )}

                            {/* STEP 6: Display AI Suggestion */}
                            {aiSuggestion && !showCustomInput && (
                                <div className="mb-6 p-5 bg-purple-50 border border-purple-100 rounded-xl animate-in fade-in slide-in-from-top-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Sparkles className="h-5 w-5 text-purple-600" />
                                        <h4 className="font-bold text-purple-900">AI Recommendation</h4>
                                    </div>
                                    
                                    <div className="flex items-end gap-4 mb-3">
                                        <div>
                                            <p className="text-xs text-purple-600 font-medium uppercase mb-1">Suggested Counter</p>
                                            <p className="text-3xl font-extrabold text-purple-700">₹{aiSuggestion.counter_price}</p>
                                        </div>
                                    </div>
                                    
                                    <p className="text-sm text-purple-800 mb-5 bg-white/50 p-3 rounded-lg">
                                        <span className="font-semibold">Reasoning:</span> {aiSuggestion.reason}
                                    </p>

                                    <div className="flex flex-wrap gap-3">
                                        <button 
                                            onClick={() => sendCounterOffer(aiSuggestion.counter_price)}
                                            className="bg-purple-600 hover:bg-purple-700 text-white py-2.5 px-5 rounded-lg font-medium flex items-center gap-2 transition"
                                        >
                                            Use AI Counter <ArrowRight className="h-4 w-4" />
                                        </button>
                                        <button 
                                            onClick={() => setShowCustomInput(true)}
                                            className="bg-white border border-purple-200 text-purple-700 hover:bg-purple-100 py-2.5 px-5 rounded-lg font-medium transition"
                                        >
                                            Custom Counter
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Manual Custom Counter Input */}
                            {(!aiSuggestion || showCustomInput) && (
                                <div className="flex items-center gap-3">
                                    <div className="relative flex-1">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                        <input 
                                            type="number" 
                                            placeholder="Enter your counter price..."
                                            value={customOffer}
                                            onChange={(e) => setCustomOffer(e.target.value)}
                                            className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-primary focus:border-primary transition"
                                        />
                                    </div>
                                    <button 
                                        onClick={() => sendCounterOffer(customOffer)}
                                        disabled={!customOffer || customOffer <= 0}
                                        className="bg-gray-900 hover:bg-gray-800 text-white py-3 px-6 rounded-xl font-medium flex items-center gap-2 transition disabled:opacity-50"
                                    >
                                        <TrendingUp className="h-5 w-5" /> Send
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}