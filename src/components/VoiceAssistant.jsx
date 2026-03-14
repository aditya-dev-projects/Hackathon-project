import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Loader2, X, ShoppingBag } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from '../lib/supabase';

// Use Gemini 2.5 Flash for 2026 stability
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export default function VoiceAssistant() {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [feedback, setFeedback] = useState("");
    const navigate = useNavigate();
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = 'en-IN';

            recognitionRef.current.onresult = (event) => {
                const text = event.results[0][0].transcript;
                setTranscript(text);
                processCommand(text);
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech Error:", event.error);
                setFeedback("I couldn't hear you. Please try again.");
                setIsListening(false);
            };

            recognitionRef.current.onend = () => setIsListening(false);
        }
    }, []);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            setFeedback("");
            setTranscript("");
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const processCommand = async (text) => {
        setIsProcessing(true);
        setFeedback("Analyzing request...");

        try {
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
            
            const prompt = `
                You are a voice assistant for "Digital Santhe". 
                The user wants to find PRODUCTS or ORDER items.
                
                Convert this command: "${text}" into JSON.
                
                RULES:
                1. If user says "find", "search", "show me", use action: "search_product".
                2. If user says "order", "buy", "add to cart", use action: "order_product".
                3. If user says "market" or "shops", use action: "open_marketplace".

                RETURN ONLY JSON:
                { "action": "search_product" | "order_product" | "open_marketplace", "item": "string" }
            `;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const cleanJson = response.text().replace(/```json|```/g, "").trim();
            const data = JSON.parse(cleanJson);

            handleAppAction(data);
        } catch (error) {
            console.error("Gemini Error:", error);
            setFeedback("Sorry, I had trouble understanding that.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleAppAction = async (data) => {
        switch (data.action) {
            case 'search_product':
                setFeedback(`Finding ${data.item} for you...`);
                // Navigates to marketplace and applies the product filter
                navigate(`/marketplace?product=${encodeURIComponent(data.item)}`);
                break;

            case 'order_product':
                setFeedback(`Processing order for ${data.item}...`);
                // Query Supabase directly for the Product ID
                const { data: products, error } = await supabase
                    .from('products')
                    .select('id, name')
                    .ilike('name', `%${data.item}%`)
                    .limit(1);

                if (products && products.length > 0) {
                    setFeedback(`Found ${products[0].name}. Opening order page...`);
                    // Direct navigation to the product page to complete the order
                    navigate(`/product/${products[0].id}`);
                } else {
                    setFeedback(`I couldn't find any "${data.item}" in the market.`);
                }
                break;

            case 'open_marketplace':
                setFeedback("Opening the marketplace.");
                navigate('/marketplace');
                break;

            default:
                setFeedback("I'm not sure how to help with that yet.");
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
            {/* Assistant UI Bubble */}
            {(feedback || transcript) && (
                <div className="bg-white p-4 rounded-2xl shadow-2xl border border-green-100 max-w-xs animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="bg-primary/10 p-1 rounded-full">
                            <ShoppingBag className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Digital Assistant</span>
                        <button className="ml-auto" onClick={() => {setFeedback(""); setTranscript("");}}>
                            <X className="h-3 w-3 text-gray-400 hover:text-gray-600" />
                        </button>
                    </div>
                    {transcript && <p className="text-sm text-gray-500 italic mb-2">"{transcript}"</p>}
                    <p className="text-sm font-bold text-gray-900 leading-tight">{feedback}</p>
                </div>
            )}

            {/* Main Microphone Button */}
            <button
                onClick={toggleListening}
                disabled={isProcessing}
                className={`h-16 w-16 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 ${
                    isListening ? 'bg-red-500 ring-4 ring-red-100' : 'bg-primary hover:bg-green-700 shadow-primary/40'
                } ${isProcessing ? 'opacity-50 cursor-wait' : ''} text-white`}
            >
                {isProcessing ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                ) : isListening ? (
                    <MicOff className="h-7 w-7" />
                ) : (
                    <Mic className="h-7 w-7" />
                )}
            </button>
        </div>
    );
}