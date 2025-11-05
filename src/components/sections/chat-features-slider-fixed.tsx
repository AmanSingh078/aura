"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';

const ChatFeaturesSliderFixed = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [slideWidth, setSlideWidth] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(1);
  
  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState(0);
  const [currentTranslate, setCurrentTranslate] = useState(0);
  const [prevTranslate, setPrevTranslate] = useState(0);
  const animationRef = useRef<number | null>(null);
  


  const features = [
    {
      title: "Compliments & Interaction Personalization",
      description: "Your emotional AI that reads your vibe, compliments your aura, and interacts like a real companion."
    },
    {
      title: "Story-Only Social Media",
      description: "Your Space, Your Energy — a pure storytelling zone with no filters, no followers, just real vibes and authentic expression."
    },
    {
      title: "Mood Tracking on Chat",
      description: "Feel seen, every time — AI that senses your mood in conversations and reflects your emotional journey."
    },
    {
      title: "Personalized Aura Themes",
      description: "Your Mood, Your Design — app themes that evolve with your aura, turning your emotional growth into visual art."
    },
    {
      title: "College Leaderboard & Vibers",
      description: "Compete, connect, and shine. Track your aura score with peers and vibe with top creators across campuses."
    },
    {
      title: "Vibe Matching (No Follows)",
      description: "A new way to connect — match through emotions, authenticity, and real vibes instead of followers."
    },
    {
      title: "Aura Castle",
      description: "Play, engage, and grow in your personal aura world — do activities, play mini-games, and build meaningful bonds."
    },
    {
      title: "Rewards for Every Action",
      description: "Earn while you feel — every authentic action earns AuraPoints to unlock rewards, themes, and exclusive merch."
    },
    {
      title: "Secured Chatting",
      description: "Private yet personal — emotion-aware encrypted chats that keep your connections safe and soulful."
    }
  ];

  // Calculate duplicated features for infinite scroll
  const getDuplicatedFeatures = () => {
    return [...features, ...features, ...features];
  };

  const duplicatedFeatures = getDuplicatedFeatures();

  // Navigation functions
  const handlePrevSlide = () => {
    setCurrentSlide(prev => prev - 1);
  };

  const handleNextSlide = () => {
    setCurrentSlide(prev => prev + 1);
  };

  // Touch/Mouse Start
  const handleDragStart = (index: number) => (event: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    setIsAutoPlaying(false);
    setIsTransitioning(false);
    
    const pos = event.type.includes('mouse') 
      ? (event as React.MouseEvent).pageX 
      : (event as React.TouchEvent).touches[0].clientX;
    
    setStartPos(pos);
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  // Touch/Mouse Move
  const handleDragMove = (event: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    
    const currentPosition = event.type.includes('mouse') 
      ? (event as React.MouseEvent).pageX 
      : (event as React.TouchEvent).touches[0].clientX;
    
    const diff = currentPosition - startPos;
    setCurrentTranslate(prevTranslate + diff);
  };

  // Touch/Mouse End
  const handleDragEnd = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    setIsTransitioning(true);
    
    const movedBy = currentTranslate - prevTranslate;
    
    // Determine slide change based on drag distance (threshold 50px)
    if (movedBy < -50 && currentSlide < duplicatedFeatures.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else if (movedBy > 50 && currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
    
    // Reset to current slide position
    const newTranslate = -currentSlide * slideWidth;
    setCurrentTranslate(newTranslate);
    setPrevTranslate(newTranslate);
    
    setTimeout(() => setIsAutoPlaying(true), 100);
  };

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying || isDragging) return;
    
    const interval = setInterval(() => {
      setCurrentSlide(prev => prev + 1);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isDragging]);

  // Handle responsive cards display
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width >= 1024) {
        setCardsToShow(3);
      } else if (width >= 768) {
        setCardsToShow(2);
      } else {
        setCardsToShow(1);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle infinite scrolling logic
  useEffect(() => {
    const totalSlides = features.length;
    
    if (currentSlide >= totalSlides * 2) {
      setIsTransitioning(false);
      setTimeout(() => {
        setCurrentSlide(totalSlides);
        const newTranslate = -totalSlides * slideWidth;
        setCurrentTranslate(newTranslate);
        setPrevTranslate(newTranslate);
        setTimeout(() => setIsTransitioning(true), 50);
      }, 50);
    } else if (currentSlide < totalSlides) {
      setIsTransitioning(false);
      setTimeout(() => {
        setCurrentSlide(totalSlides * 2 - 1);
        const newTranslate = -(totalSlides * 2 - 1) * slideWidth;
        setCurrentTranslate(newTranslate);
        setPrevTranslate(newTranslate);
        setTimeout(() => setIsTransitioning(true), 50);
      }, 50);
    } else {
      const newTranslate = -currentSlide * slideWidth;
      setCurrentTranslate(newTranslate);
      setPrevTranslate(newTranslate);
    }
  }, [currentSlide, features.length, slideWidth]);

  // Handle resize to calculate slide width
  useEffect(() => {
    const handleResize = () => {
      if (sliderRef.current) {
        const containerWidth = sliderRef.current.clientWidth;
        setSlideWidth(containerWidth / cardsToShow);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [cardsToShow]);

  // Initialize at middle set
  useEffect(() => {
    setCurrentSlide(features.length);
    const initialTranslate = -features.length * slideWidth;
    setCurrentTranslate(initialTranslate);
    setPrevTranslate(initialTranslate);
  }, [features.length, slideWidth]);

  // Go to specific slide
  const goToSlide = (index: number) => {
    setCurrentSlide(features.length + index);
  };

  // Helper function to get the active dot index
  const getActiveDotIndex = () => {
    const normalizedIndex = ((currentSlide % features.length) + features.length) % features.length;
    return normalizedIndex;
  };

  // Calculate number of dots
  const getTotalDots = () => {
    return features.length;
  };

  return (
    <section 
      className="relative py-20 sm:py-24 md:py-32 overflow-hidden bg-transparent"
    >
      {/* Refined background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 [background-image:radial-gradient(50%_40%_at_50%_0%,rgba(212,175,55,0.03),transparent_70%)]"></div>
      </div>
      
      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center mb-16 sm:mb-20">
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-4 sm:mb-6 text-white title">
            The Internet needed a reset.<br />
            <span className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl italic font-light" style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #d94fed 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>And that's why we built Aurameter</span>
          </h2>
          <div className="mt-6 sm:mt-8 flex justify-center">
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-yellow-500/60 to-transparent"></div>
          </div>
        </div>

        {/* Enhanced Carousel Container - Larger */}
        <div className="carousel-box bg-black/20 backdrop-blur-md rounded-3xl p-8 sm:p-10 lg:p-14 max-w-7xl mx-auto relative">
          <div className="slider-container relative">
            
            {/* Previous Button */}
            <button
              onClick={handlePrevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-black/40 hover:bg-black/60 border border-yellow-500/20 hover:border-yellow-500/40 rounded-full flex items-center justify-center transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-yellow-500/20 group -translate-x-6 sm:-translate-x-8"
              aria-label="Previous slide"
            >
              <svg 
                className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Next Button */}
            <button
              onClick={handleNextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-black/40 hover:bg-black/60 border border-yellow-500/20 hover:border-yellow-500/40 rounded-full flex items-center justify-center transition-all duration-300 backdrop-blur-sm shadow-lg hover:shadow-yellow-500/20 group translate-x-6 sm:translate-x-8"
              aria-label="Next slide"
            >
              <svg 
                className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400 group-hover:text-yellow-500 transition-colors duration-300" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <div 
              className="slider-wrapper overflow-hidden relative select-none"
              style={{ 
                cursor: isDragging ? 'grabbing' : 'grab',
                touchAction: 'pan-y pinch-zoom'
              }}
            >
              {/* Slider */}
              <div className="slider overflow-hidden rounded-2xl">
                <div 
                  ref={sliderRef}
                  className={`flex ${isTransitioning && !isDragging ? 'transition-transform duration-700 ease-out' : ''}`}
                  style={{ 
                    transform: `translateX(${currentTranslate}px)`,
                    willChange: 'transform'
                  }}
                  onMouseDown={handleDragStart(currentSlide)}
                  onMouseMove={handleDragMove}
                  onMouseUp={handleDragEnd}
                  onMouseLeave={handleDragEnd}
                  onTouchStart={handleDragStart(currentSlide)}
                  onTouchMove={handleDragMove}
                  onTouchEnd={handleDragEnd}
                >
                  {duplicatedFeatures.map((feature, index) => (
                    <div 
                      key={index}
                      className="flex-shrink-0 px-3 sm:px-4 lg:px-5"
                      style={{ width: `${100 / cardsToShow}%` }}
                    >
                      <div className="card group bg-gradient-to-br from-black/90 via-black/95 to-black/90 p-10 sm:p-11 lg:p-14 relative flex flex-col w-full transition-all duration-300 ease-out rounded-xl overflow-hidden border border-yellow-500/20 hover:border-yellow-500/40 h-64 sm:h-72 lg:h-80">
                        
                        <div className="card-content flex flex-col justify-center flex-1 relative z-10 pointer-events-none">
                          <h3 className="text-xl sm:text-2xl lg:text-3xl font-semibold mb-4 sm:mb-5 leading-tight text-white/95 title line-clamp-2">
                            {feature.title}
                          </h3>
                          <p className="text-base sm:text-lg leading-relaxed text-gray-400 font-light subtitle line-clamp-4">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Refined Dots Navigation */}
            <div className="dots flex justify-center items-center gap-2 sm:gap-3 mt-10 sm:mt-12">
              {Array.from({ length: getTotalDots() }).map((_, index) => (
                <button
                  key={index}
                  className={`dot rounded-full cursor-pointer transition-all duration-500 ease-out ${
                    index === getActiveDotIndex()
                      ? 'w-10 sm:w-12 h-2 bg-gradient-to-r from-yellow-500/90 to-yellow-600/90 shadow-[0_0_16px_rgba(212,175,55,0.4)]' 
                      : 'w-2 h-2 bg-gray-600/60 hover:bg-gray-500/80'
                  }`}
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChatFeaturesSliderFixed;
