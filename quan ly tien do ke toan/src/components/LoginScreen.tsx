/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Shield, User, ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import { User as UserType } from '../types';

interface LoginScreenProps {
  users: UserType[];
  onLogin: (user: UserType) => void;
  onOpenExporter: () => void;
}

export default function LoginScreen({ users, onLogin, onOpenExporter }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const leaderUser = users.find(u => u.role === 'LEADER') || users[0];
  const accountantUser = users.find(u => u.role === 'ACCOUNTANT') || users[2];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const foundUser = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );

    if (foundUser) {
      setError('');
      onLogin(foundUser);
    } else {
      setError('Email hoặc mật khẩu không chính xác. Vui lòng thử lại!');
    }
  };

  const handleQuickLogin = (quickUser: UserType) => {
    setEmail(quickUser.email);
    setPassword(quickUser.password || '');
    setError('');
    onLogin(quickUser);
  };

  return (
    <div id="login-screen-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background design elements */}
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-100 rounded-full blur-3xl opacity-50 pointer-events-none" />

      {/* Exporter shortcut inside workspace */}
      <div className="absolute top-4 right-4 z-20">
        <button
          id="btn-open-exporter-login"
          onClick={onOpenExporter}
          className="flex items-center gap-2 bg-white hover:bg-slate-50 text-blue-600 font-medium px-4 py-2 rounded-xl shadow-xs border border-slate-200 transition-all text-xs"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          Nhúng GitHub / Vercel (1 File duy nhất)
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* App Logo Emblem */}
        <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Layers className="h-7 w-7 text-white" />
        </div>
        <h2 className="mt-5 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Hệ Thống Quản Lý Tiến Độ
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Phòng Kế Toán - Theo dõi hiệu suất công việc đồng bộ
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 rounded-2xl border border-slate-100 sm:px-10">
          <form id="login-form" onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Tên đăng nhập (Email)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder-slate-400 outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm placeholder-slate-400 outline-none transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-all focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div id="login-error-msg" className="bg-rose-50 text-rose-600 p-3 rounded-xl text-xs font-medium border border-rose-100 flex items-start gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              id="btn-submit-login"
              type="submit"
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all cursor-pointer"
            >
              Đăng nhập hệ thống
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Login Section directly requested for ease of preview */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center mb-4">
              Đăng nhập nhanh để trải nghiệm (Chỉ có ở bản demo)
            </h3>
            
            <div className="space-y-3">
              {/* Leader quick login */}
              {leaderUser && (
                <div className="bg-blue-50/50 hover:bg-blue-50 border border-blue-100 rounded-xl p-3 transition-colors cursor-pointer"
                     onClick={() => handleQuickLogin(leaderUser)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="text-xs font-bold text-blue-900">{leaderUser.name}</p>
                        <p className="text-[10px] text-blue-500">{leaderUser.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded-md uppercase">Lãnh đạo</span>
                  </div>
                </div>
              )}

              {/* Accountant quick login */}
              {accountantUser && (
                <div className="bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 rounded-xl p-3 transition-colors cursor-pointer"
                     onClick={() => handleQuickLogin(accountantUser)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-emerald-600" />
                      <div>
                        <p className="text-xs font-bold text-emerald-900">{accountantUser.name}</p>
                        <p className="text-[10px] text-emerald-500">{accountantUser.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-md uppercase">Kế Toán</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* System security badge */}
        <p className="mt-6 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          Dữ liệu mã hóa an toàn & lưu trữ cục bộ (Local Storage)
        </p>
      </div>
    </div>
  );
}
