import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldXLogo } from '../common/ShieldXLogo';
import { ShieldCheck, Lock, Mail, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-[#040814] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/">
              <ShieldXLogo />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Enterprise-grade endpoint protection, cloud threat intelligence, and unified
              subscription security for individuals and families.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              24/7 Cloud Threat Defense
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Product
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/features" className="hover:text-blue-400 transition">
                  Protection Features
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-blue-400 transition">
                  Subscription Plans
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-blue-400 transition">
                  Security Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-blue-400 transition">
                  Operations Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-blue-400 transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-400 transition">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-400 transition">
                  Account Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-blue-400 transition">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Legal & Trust
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/terms" className="hover:text-blue-400 transition">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-blue-400 transition">
                  Privacy Policy
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-2 text-xs text-slate-400">
                <Mail className="h-3.5 w-3.5 text-blue-400" />
                support@shieldx.io
              </li>
              <li className="flex items-center gap-2 text-xs text-slate-400">
                <Globe className="h-3.5 w-3.5 text-blue-400" />
                Global Threat Intelligence Network
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} ShieldX Security Inc. All rights reserved.</p>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
            <span>256-Bit Encrypted Endpoint Security Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
