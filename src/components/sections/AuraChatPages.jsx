import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Send, Sparkles, Bot, User, Menu, X, Heart, Zap, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  doc,
  setDoc,
  addDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import axios from "axios";

const MessageScreen = ({ onBack }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [user, setUser] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [auraMood, setAuraMood] = useState("neutral");
  const [isLoading, setIsLoading] = useState(true);
  const chatRef = useRef(null);
  const router = useRouter();

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMenuOpen(false);
      }
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // 🪄 Load user from localStorage on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem('auraUser');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setShowPopup(false);
    } else {
      setShowPopup(true);
    }
    setMessages([]);
    
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  // 🪄 Save user to localStorage whenever user state changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('auraUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('auraUser');
    }
  }, [user]);

  // 🪄 Firestore real-time listener
  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, "messages", user.userId, "chats"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firestoreMessages = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })).sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeA - timeB;
      });

      setMessages(prev => {
        const hasLocalMessages = prev.some(msg => msg.isLocal);
        if (!hasLocalMessages) {
          return firestoreMessages;
        }
        return prev;
      });

      // Set aura mood based on last message
      if (firestoreMessages.length > 0) {
        const lastMsg = firestoreMessages[firestoreMessages.length - 1];
        if (lastMsg.sender === "aura") {
          updateAuraMood(lastMsg.text);
        }
      }
    }, (error) => {
      console.error("Error in Firestore listener:", error);
    });

    return () => unsubscribe();
  }, [user]);

  // Update aura mood
  const updateAuraMood = (text) => {
    if (text?.includes("✨") || text?.includes("amazing") || text?.includes("wonderful")) {
      setAuraMood("happy");
    } else if (text?.includes("⚡") || text?.includes("exciting") || text?.includes("awesome")) {
      setAuraMood("excited");
    } else if (text?.includes("🤔") || text?.includes("think") || text?.includes("consider")) {
      setAuraMood("thoughtful");
    } else {
      setAuraMood("neutral");
    }
  };

  // ✅ FIXED: Always start at bottom and scroll to bottom for new messages
  useEffect(() => {
    if (chatRef.current) {
      const el = chatRef.current;
      setTimeout(() => {
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      }, 100);
    }
  }, [messages]);

  // Scroll to bottom on initial load
  useEffect(() => {
    if (chatRef.current && messages.length > 0) {
      const el = chatRef.current;
      setTimeout(() => {
        if (el) {
          el.scrollTop = el.scrollHeight;
        }
      }, 300);
    }
  }, [messages.length]);

  const handleStartConversation = async () => {
    if (!nameInput.trim()) return;

    const newUser = {
      userId: `user_${Date.now()}`,
      name: nameInput.trim(),
    };

    try {
      setUser(newUser);
      setShowPopup(false);

      // Save user to localStorage
      localStorage.setItem('auraUser', JSON.stringify(newUser));

      await setDoc(doc(db, "messages", newUser.userId), {
        name: newUser.name,
        createdAt: serverTimestamp(),
        interests: [],
        persona: [],
        latestMood: "",
      });

      const welcomeMessage = {
        id: `welcome_${Date.now()}`,
        sender: "aura",
        text: `Hey ${newUser.name} 👋 — nice to meet you! I'm Aura, your personal AI companion. Ready to explore your aura and discover insights about yourself? ✨`,
        avatar: "https://firebasestorage.googleapis.com/v0/b/client-01-a6574.firebasestorage.app/o/products%2FWhatsApp%20Image%202025-10-27%20at%2014.54.09_746ba53f.jpg?alt=media&token=9562a8c1-3ba5-478a-8570-359b57326131",
        createdAt: serverTimestamp(),
      };

      setMessages([welcomeMessage]);
      await addDoc(collection(db, "messages", newUser.userId, "chats"), welcomeMessage);
      
    } catch (error) {
      console.error("Error starting conversation:", error);
      setUser(null);
      setShowPopup(true);
      localStorage.removeItem('auraUser');
    }
  };

  // 🪄 FIXED: Messages always appear at bottom
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || isTyping) return;

    const userMessageText = newMessage.trim();
    setNewMessage("");

    const userMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: userMessageText,
      avatar: "https://randomuser.me/api/portraits/lego/1.jpg",
      createdAt: serverTimestamp(),
      timestamp: Date.now(),
    };

    const placeholderId = `placeholder_${Date.now()}`;
    const auraPlaceholder = {
      id: placeholderId,
      sender: "aura",
      text: "💫 Aura is thinking...",
      avatar: "https://firebasestorage.googleapis.com/v0/b/client-01-a6574.firebasestorage.app/o/products%2FWhatsApp%20Image%202025-10-27%20at%2014.54.09_746ba53f.jpg?alt=media&token=9562a8c1-3ba5-478a-8570-359b57326131",
      pending: true,
      isLocal: true,
      timestamp: Date.now() + 1,
    };

    try {
      // Add user message and AI placeholder to bottom
      setMessages(prev => [...prev, userMessage, auraPlaceholder]);
      setIsTyping(true);

      // Send user message to Firestore
      await addDoc(collection(db, "messages", user.userId, "chats"), {
        sender: "user",
        text: userMessageText,
        avatar: "https://randomuser.me/api/portraits/lego/1.jpg",
        createdAt: serverTimestamp(),
      });

      // Get AI response
      const res = await axios.post(
        "https://us-central1-client-01-a6574.cloudfunctions.net/auraChat",
        {
          userId: user.userId,
          message: userMessageText,
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 30000,
        }
      );

      const data = res.data;
      
      if (!data || (data.hasOwnProperty('success') && !data.success) || data.hasOwnProperty('error')) {
        throw new Error(data?.error || "Function error");
      }

      const replyText = data.reply || data.response || JSON.stringify(data);

      // Replace placeholder with AI response at bottom
      setMessages(prev => prev.map(msg => 
        msg.id === placeholderId 
          ? {
              ...msg,
              id: `aura_${Date.now()}`,
              text: replyText,
              pending: false,
              isLocal: false,
              createdAt: serverTimestamp(),
            }
          : msg
      ));

      // Save AI response to Firestore
      await addDoc(collection(db, "messages", user.userId, "chats"), {
        sender: "aura",
        text: replyText,
        avatar: "https://firebasestorage.googleapis.com/v0/b/client-01-a6574.firebasestorage.app/o/products%2FWhatsApp%20Image%202025-10-27%20at%2014.54.09_746ba53f.jpg?alt=media&token=9562a8c1-3ba5-478a-8570-359b57326131",
        createdAt: serverTimestamp(),
      });

      updateAuraMood(replyText);

    } catch (err) {
      console.error("AuraChat error:", err);
      
      let errorMessage = "⚠️ Sorry, I couldn't process that. Can you try again?";
      if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      if (err.message?.includes("API key") || err.message?.includes("timeout")) {
        errorMessage = "⚠️ The AI service is temporarily unavailable. Please try again later.";
      }

      // Replace placeholder with error message at bottom
      setMessages(prev => prev.map(msg => 
        msg.id === placeholderId 
          ? {
              ...msg,
              text: errorMessage,
              pending: false,
              isLocal: false,
            }
          : msg
      ));
    } finally {
      setIsTyping(false);
    }
  };

  // Enhanced message rendering
  const renderMessageContent = (text, isPending = false) => {
    if (isPending) {
      return (
        <div className="flex items-center">
          <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mr-1 animate-bounce"></div>
          <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mr-1 animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
        </div>
      );
    }

    if (text.includes("✨") || text.includes("🌟") || text.includes("💫")) {
      return (
        <div className="flex items-start">
          <Sparkles className="w-4 h-4 mr-2 text-yellow-300 flex-shrink-0 mt-0.5" />
          <span>{text}</span>
        </div>
      );
    }
    if (text.includes("❤️") || text.includes("💖") || text.includes("💙")) {
      return (
        <div className="flex items-start">
          <Heart className="w-4 h-4 mr-2 text-red-400 flex-shrink-0 mt-0.5" />
          <span>{text}</span>
        </div>
      );
    }
    if (text.includes("⚡") || text.includes("zap") || text.includes("energy")) {
      return (
        <div className="flex items-start">
          <Zap className="w-4 h-4 mr-2 text-blue-400 flex-shrink-0 mt-0.5" />
          <span>{text}</span>
        </div>
      );
    }
    if (text.includes("⭐") || text.includes("star") || text.includes("amazing")) {
      return (
        <div className="flex items-start">
          <Star className="w-4 h-4 mr-2 text-yellow-300 flex-shrink-0 mt-0.5" />
          <span>{text}</span>
        </div>
      );
    }
    return text;
  };

  // Get aura mood icon
  const getAuraMoodIcon = () => {
    switch (auraMood) {
      case "happy": return "😊";
      case "excited": return "🤩";
      case "thoughtful": return "🤔";
      default: return "✨";
    }
  };

  // Handle back button with user cleanup
  const handleBack = () => {
    // Optional: Clear user data when going back
    // localStorage.removeItem('auraUser');
    // setUser(null);
    
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  // Clear user data (optional function for logout)
  const handleClearUser = () => {
    localStorage.removeItem('auraUser');
    setUser(null);
    setMessages([]);
    setShowPopup(true);
  };

  // Show loading state initially
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-white text-xl">Initializing Aura Experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative" style={{ 
      backgroundImage: "url('/image/theme1.webp')", 
      backgroundSize: 'cover', 
      backgroundPosition: 'center', 
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }}>
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobile && isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col p-6 backdrop-blur-lg"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold">Menu</h2>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-col space-y-4">
              <button
                onClick={() => {
                  router.push("/");
                  setIsMenuOpen(false);
                }}
                className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-3"
              >
                <Sparkles size={20} />
                Home
              </button>
              <button
                onClick={() => {
                  router.push("/aura");
                  setIsMenuOpen(false);
                }}
                className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-3"
              >
                <Heart size={20} />
                Aura Test
              </button>
              <button
                onClick={() => {
                  router.push("/team");
                  setIsMenuOpen(false);
                }}
                className="text-left p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-3"
              >
                <User size={20} />
                Our Team
              </button>
              {user && (
                <button
                  onClick={() => {
                    handleClearUser();
                    setIsMenuOpen(false);
                  }}
                  className="text-left p-4 rounded-xl bg-red-500/20 hover:bg-red-500/30 transition-colors flex items-center gap-3 text-red-400"
                >
                  <X size={20} />
                  Clear Session
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Container */}
      <div className="flex flex-col w-full h-screen bg-black/80 backdrop-blur-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/80 backdrop-blur-sm sticky top-0 z-40">
          <div className="flex items-center gap-2">
            {isMobile ? (
              <button
                onClick={() => setIsMenuOpen(true)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <Menu size={20} />
              </button>
            ) : (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 bg-transparent border-none text-white cursor-pointer hover:text-purple-300 transition-colors group"
              >
                <div className="p-2 rounded-full bg-white/5 group-hover:bg-purple-500/20 transition-colors">
                  <ArrowLeft size={20} />
                </div>
                <span className="font-semibold hidden sm:inline">Back</span>
              </button>
            )}
            <div className="flex items-center gap-2 ml-2">
              <div className="relative">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black flex items-center justify-center border border-white/10">
                  <Bot size={isMobile ? 16 : 20} className="text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-xs border-2 border-black">
                  {getAuraMoodIcon()}
                </div>
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold">Aura AI</h1>
                <p className="text-xs text-gray-400 -mt-1 hidden sm:block">
                  {user ? `Welcome back, ${user.name}` : 'Test Our first new AI'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && !isMobile && (
              <button
                onClick={handleClearUser}
                className="flex items-center gap-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full px-3 py-2 cursor-pointer text-sm font-semibold hover:bg-red-500/30 transition-all"
              >
                <X size={14} />
                Clear
              </button>
            )}
            <button
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-none rounded-full px-3 py-2 sm:px-4 sm:py-2 cursor-pointer text-sm font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg group"
              onClick={() => router.push("/")}
            >
              <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
              <span className="hidden xs:inline">AuraMeter</span>
            </button>
          </div>
        </div>

        {/* Messages Area - FIXED: Always start at bottom with flex-col-reverse */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto p-3 sm:p-4 pb-28 sm:pb-32 flex flex-col-reverse"
          style={{ 
            display: 'flex',
            flexDirection: 'column-reverse',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {/* Messages Container - Reverse order so newest are at bottom visually */}
          <div className="flex flex-col gap-3 sm:gap-4">
            <AnimatePresence>
              {messages.map((msg) => {
                const isMe = msg.sender === "user";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${isMe ? "justify-end" : "justify-start"} w-full`}
                  >
                    {!isMe && (
                      <div className="flex flex-col items-start mr-2 sm:mr-3">
                        <div className="relative">
                          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-black flex items-center justify-center border-2 border-purple-500/50 shadow-lg">
                            <Bot size={isMobile ? 16 : 24} className="text-white" />
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-5 sm:h-5 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-xs border-2 border-black">
                            {getAuraMoodIcon()}
                          </div>
                        </div>
                        <span className="text-xs text-gray-400 font-medium mt-1 hidden sm:block">Aura</span>
                      </div>
                    )}
                    <motion.div
                      className={`max-w-[85%] xs:max-w-[80%] p-3 sm:p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                        isMe
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none"
                          : "bg-black/80 text-white rounded-bl-none border border-white/10 backdrop-blur-sm"
                      }`}
                    >
                      {renderMessageContent(msg.text, msg.pending)}
                    </motion.div>
                    {isMe && (
                      <div className="flex flex-col items-end ml-2 sm:ml-3">
                        <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-black flex items-center justify-center border-2 border-cyan-500/50 shadow-lg">
                          <User size={isMobile ? 16 : 24} className="text-white" />
                        </div>
                        <span className="text-xs text-gray-400 font-medium mt-1 hidden sm:block">You</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Input Bar */}
        <div className="fixed bottom-0 left-0 right-0 flex justify-center bg-black/80 backdrop-blur-sm border-t border-white/10 p-3 z-30">
          <div className="w-full max-w-4xl flex items-center p-2 bg-black/80 rounded-full border border-white/10 mx-2 sm:mx-4 shadow-lg backdrop-blur-sm">
            <input
              type="text"
              placeholder="Message Aura..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1 h-12 sm:h-14 px-4 sm:px-6 bg-transparent text-white border-none outline-none text-sm placeholder-gray-400"
              disabled={isTyping}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isTyping}
              className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full flex items-center justify-center mr-1 sm:mr-2 ${
                newMessage.trim() && !isTyping
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg"
                  : "bg-gray-900 text-gray-500 cursor-not-allowed"
              } transition-all duration-300`}
            >
              <Send size={18} />
            </motion.button>
          </div>
        </div>

        {/* Welcome Popup */}
        <AnimatePresence>
          {showPopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 20 }}
                className="bg-black/90 border border-white/10 rounded-2xl p-6 sm:p-8 text-center w-full max-w-md backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-purple-900 to-black rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 border-2 border-purple-500/50 shadow-xl"
                >
                  <Sparkles size={isMobile ? 32 : 40} className="text-white" />
                </motion.div>
                <motion.h2 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl sm:text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400"
                >
                  Welcome to Aura Chat
                </motion.h2>
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-300 mb-6 sm:mb-8 text-sm sm:text-base"
                >
                  Discover insights about yourself with our AI-powered aura analysis. 
                  Start by entering your name below.
                </motion.p>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mb-6 sm:mb-8"
                >
                  <input
                    type="text"
                    placeholder="Your name..."
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full p-4 sm:p-5 rounded-2xl border border-white/10 bg-black/80 text-white outline-none focus:border-purple-500 transition-colors mb-4 sm:mb-6 text-sm sm:text-base placeholder-gray-400 shadow-lg backdrop-blur-sm"
                    onKeyDown={(e) => e.key === "Enter" && handleStartConversation()}
                  />
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStartConversation}
                    disabled={!nameInput.trim()}
                    className={`w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 sm:py-5 rounded-2xl font-bold transition-all shadow-xl text-sm sm:text-lg ${
                      nameInput.trim() 
                        ? "hover:from-purple-700 hover:to-indigo-700" 
                        : "opacity-50 cursor-not-allowed"
                    }`}
                  >
                    Begin Your Journey ✨
                  </motion.button>
                </motion.div>
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500"
                >
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />
                    <span>Personalized</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-red-400" />
                    <span>Insightful</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />
                    <span>Instant</span>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MessageScreen;