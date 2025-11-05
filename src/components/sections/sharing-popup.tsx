"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface SharingPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName: string;
  userEmail: string;
  collegeName: string;
}

export function SharingPopup({ open, onOpenChange, userName, userEmail, collegeName }: SharingPopupProps) {
  // Create sharing message
  const sharingMessage = `Hey! I just joined the waitlist for AuraMeter - the AI-powered emotional social app that measures and enhances your aura. Join me and let's farm our auras together! 🌟`;
  
  // Create sharing URLs
  const inviteLink = 'https://aurameter.com'; // Replace with actual invite link
  
  // WhatsApp sharing URL
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(sharingMessage + ' ' + inviteLink)}`;
  
  // Instagram sharing (Instagram doesn't allow direct message sharing, so we'll provide a copy option)
  const instagramUrl = `https://www.instagram.com/`;
  
  // Telegram sharing URL
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent(sharingMessage)}`;
  
  // Copy to clipboard function
  const copyToClipboard = () => {
    navigator.clipboard.writeText(sharingMessage + ' ' + inviteLink);
    alert('Copied to clipboard!');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-900/80 border border-[#8B5CF6]/20 rounded-xl max-w-xs backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-center text-white">
            Share with Friends!
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center py-3">
          <div className="mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                <polyline points="16,6 12,2 8,6"></polyline>
                <line x1="12" y1="2" x2="12" y2="15"></line>
              </svg>
            </div>
            <h3 className="text-base font-semibold text-white mb-1">Congratulations, {userName}!</h3>
            <p className="text-gray-300 text-xs">
              You've joined the waitlist for {collegeName}. Share with friends!
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mt-4">
            <a 
              href={whatsappUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-green-500/10 hover:bg-green-500/20 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-white">
                  <path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
              </div>
              <span className="text-xs text-white">WhatsApp</span>
            </a>
            
            <button 
              onClick={copyToClipboard}
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 hover:opacity-90 transition-opacity"
            >
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-purple-600">
                  <path fill="currentColor" d="M7.5 21.5c-.8 0-1.5-.7-1.5-1.5v-11c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v11c0 .8-.7 1.5-1.5 1.5zm4.5-12.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v11c0 .8-.7 1.5-1.5 1.5s-1.5-.7-1.5-1.5v-11zm9-4c0-.8-.7-1.5-1.5-1.5H4C3.2 3.5 2.5 4.2 2.5 5v15c0 .8.7 1.5 1.5 1.5h16c.8 0 1.5-.7 1.5-1.5V5c0-.8-.7-1.5-1.5-1.5zm-13.5 0c-.8 0-1.5.7-1.5 1.5s.7 1.5 1.5 1.5 1.5-.7 1.5-1.5-.7-1.5-1.5-1.5zm9 0c-.8 0-1.5.7-1.5 1.5s.7 1.5 1.5 1.5 1.5-.7 1.5-1.5-.7-1.5-1.5-1.5z"/>
                </svg>
              </div>
              <span className="text-xs text-white">Copy</span>
            </button>
            
            <a 
              href={telegramUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mb-1">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 text-white">
                  <path fill="currentColor" d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.14.141-.259.259-.374.261l.213-3.053 5.56-5.022c.24-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.136-.954l11.566-4.458c.538-.196 1.006.128.832.941z"/>
                </svg>
              </div>
              <span className="text-xs text-white">Telegram</span>
            </a>
          </div>
          
          <div className="mt-4">
            <Button 
              onClick={() => onOpenChange(false)}
              className="w-full bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 text-white hover:bg-[#8B5CF6]/20 text-sm h-8"
              size="sm"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}