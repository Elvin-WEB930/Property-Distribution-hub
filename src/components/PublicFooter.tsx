// src/components/PublicFooter.tsx
import React from 'react';
import { Phone, Mail, MapPin, ExternalLink, ShieldCheck } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-800 text-neutral-400 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-white font-black text-sm">
            <div className="w-6 h-6 rounded bg-red-600 flex items-center justify-center font-bold text-white text-xs">P</div>
            <span>PELSER REAL ESTATE</span>
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Registered with the Property Practitioners Regulatory Authority (PPRA). Full service South African property brokerage.
          </p>
          <div className="text-[10px] text-amber-400 font-mono">
            Powered by ELVINCHI Distribution Engine
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2 text-xs">Regional Office Switchboards</h4>
          <div className="space-y-1.5 text-[11px]">
            <div>Gauteng Central: 082 491 7684</div>
            <div>Free State: 083 335 0565</div>
            <div>North West: 018 297 8000</div>
            <div>Email: info@pelsergroup.co.za</div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2 text-xs">Major Operating Hubs</h4>
          <div className="space-y-1 text-[11px]">
            <div>Johannesburg & Alberton</div>
            <div>Bloemfontein & Welkom</div>
            <div>Potchefstroom & Parys</div>
            <div>Jeffreys Bay & Gqeberha</div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-white mb-2 text-xs">Accreditation & Compliance</h4>
          <div className="space-y-1 text-[11px] text-neutral-400">
            <div>✓ PPRA Registered Firm (38222)</div>
            <div>✓ Fidelity Fund Certificate (FFC)</div>
            <div>✓ POPIA Compliant Client Portal</div>
            <div>✓ ZAP Hub Syndication Gateway</div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500">
        <div>© 2026 Pelser Real Estate. All rights reserved. Technology creator: ELVINCHI (Pty) Ltd.</div>
        <div className="mt-2 sm:mt-0 space-x-4">
          <span>Terms of Service</span>
          <span>Privacy Policy</span>
          <span>PAIA Manual</span>
        </div>
      </div>
    </footer>
  );
};
