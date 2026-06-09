/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Task } from './types';

// Predefined leaders
export const DEFAULT_LEADERS: User[] = [
  {
    email: 'truongphong@company.com',
    name: 'Lê Minh Trí (Trưởng Phòng)',
    role: 'LEADER',
    password: 'Leader123password',
    createdAt: '2026-01-10'
  },
  {
    email: 'phophong@company.com',
    name: 'Nguyễn Thu Hà (Phó Phòng)',
    role: 'LEADER',
    password: 'Leader123password',
    createdAt: '2026-01-15'
  }
];

// Seed accountants
export const DEFAULT_ACCOUNTANTS: User[] = [
  {
    email: 'ketoan1@company.com',
    name: 'Trần Thị Hồng',
    role: 'ACCOUNTANT',
    password: 'Accountant123',
    createdAt: '2026-02-01'
  },
  {
    email: 'ketoan2@company.com',
    name: 'Phạm Văn Nam',
    role: 'ACCOUNTANT',
    password: 'Accountant123',
    createdAt: '2026-03-15'
  },
  {
    email: 'ketoan3@company.com',
    name: 'Vũ Hoàng My',
    role: 'ACCOUNTANT',
    password: 'Accountant123',
    createdAt: '2026-04-10'
  }
];

// Seed tasks covering May and June 2026
export const DEFAULT_TASKS: Task[] = [
  {
    id: 't-1',
    seq: 1,
    description: 'Đối chiếu hóa đơn thuế đầu vào và đầu ra - Tháng 05/2026',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-05-02',
    completedDate: '2026-05-08',
    volume: 85, // Nhiều
    completion: 95, // Tốt
    accountantEmail: 'ketoan1@company.com'
  },
  {
    id: 't-2',
    seq: 2,
    description: 'Chi lương cho cán bộ nhân viên tháng 05/2026',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-05-10',
    completedDate: '2026-05-12',
    volume: 50, // Trung bình
    completion: 100, // Tốt
    accountantEmail: 'ketoan1@company.com'
  },
  {
    id: 't-3',
    seq: 3,
    description: 'Hoàn thiện hồ sơ quyết toán thuế thu nhập doanh nghiệp năm 2025 sáp nhập',
    type: 'DOT_XUAT',
    assignedDate: '2026-05-15',
    completedDate: '2026-05-28',
    volume: 95, // Nhiều
    completion: 88, // Đạt
    accountantEmail: 'ketoan1@company.com'
  },
  {
    id: 't-4',
    seq: 4,
    description: 'Lập báo cáo quản trị doanh thu quý 1 bổ sung',
    type: 'DOT_XUAT',
    assignedDate: '2026-05-20',
    completedDate: '2026-05-25',
    volume: 65, // Trung bình
    completion: 68, // Không đạt
    accountantEmail: 'ketoan2@company.com'
  },
  {
    id: 't-5',
    seq: 5,
    description: 'Kiểm kê định kỳ kho nguyên vật liệu quý 2 lần một',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-05-22',
    completedDate: '2026-05-24',
    volume: 40, // Trung bình
    completion: 92, // Tốt
    accountantEmail: 'ketoan2@company.com'
  },
  {
    id: 't-6',
    seq: 6,
    description: 'Xử lý các chứng từ tạm ứng đi công tác và mua sắm khẩn cấp',
    type: 'DOT_XUAT',
    assignedDate: '2026-05-25',
    completedDate: '2026-05-29',
    volume: 30, // Ít
    completion: 85, // Đạt
    accountantEmail: 'ketoan2@company.com'
  },
  {
    id: 't-7',
    seq: 7,
    description: 'Báo cáo chi phí vận hành phòng sản xuất và phân xưởng',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-05-05',
    completedDate: '2026-05-15',
    volume: 75, // Nhiều
    completion: 72, // Đạt
    accountantEmail: 'ketoan3@company.com'
  },
  {
    id: 't-8',
    seq: 8,
    description: 'Giải trình số liệu báo cáo tài chính với Đoàn Kiểm toán Nội bộ',
    type: 'DOT_XUAT',
    assignedDate: '2026-05-18',
    completedDate: '2026-05-22',
    volume: 90, // Nhiều
    completion: 91, // Tốt
    accountantEmail: 'ketoan3@company.com'
  },
  {
    id: 't-9',
    seq: 9,
    description: 'Xuất hóa đơn điện tử cho các đơn hàng khu vực phía Bắc',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-06-01',
    completedDate: '2026-06-05',
    volume: 25, // Ít
    completion: 93, // Tốt
    accountantEmail: 'ketoan1@company.com'
  },
  {
    id: 't-10',
    seq: 10,
    description: 'Thu hồi công nợ quá hạn của nhóm đại lý phân phối cấp 1',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-06-02',
    completedDate: '2026-06-08',
    volume: 80, // Nhiều
    completion: 78, // Đạt
    accountantEmail: 'ketoan2@company.com'
  },
  {
    id: 't-11',
    seq: 11,
    description: 'Biên soạn hướng dẫn quy trình kiểm soát hao hụt kho mới',
    type: 'DOT_XUAT',
    assignedDate: '2026-06-01',
    completedDate: '2026-06-07',
    volume: 68, // Trung bình
    completion: 85, // Đạt
    accountantEmail: 'ketoan3@company.com'
  },
  {
    id: 't-12',
    seq: 12,
    description: 'Rà soát chi tiết quỹ phúc lợi công đoàn - Kế hoạch quý 2',
    type: 'THUONG_XUYEN',
    assignedDate: '2026-06-04',
    completedDate: '', // Chưa hoàn thành
    volume: 35, // Trung bình
    completion: 0, // Chưa đánh giá
    accountantEmail: 'ketoan3@company.com'
  }
];

// Helper to initialize local storage
export function initializeLocalStorage() {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem('acc_tracker_users')) {
    // Combine leaders and default accountants in storage
    const allUsers = [...DEFAULT_LEADERS, ...DEFAULT_ACCOUNTANTS];
    localStorage.setItem('acc_tracker_users', JSON.stringify(allUsers));
  }

  if (!localStorage.getItem('acc_tracker_tasks')) {
    localStorage.setItem('acc_tracker_tasks', JSON.stringify(DEFAULT_TASKS));
  }
}

// Data loaders
export function getUsers(): User[] {
  initializeLocalStorage();
  const data = localStorage.getItem('acc_tracker_users');
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]) {
  localStorage.setItem('acc_tracker_users', JSON.stringify(users));
}

export function getTasks(): Task[] {
  initializeLocalStorage();
  const data = localStorage.getItem('acc_tracker_tasks');
  return data ? JSON.parse(data) : [];
}

export function saveTasks(tasks: Task[]) {
  localStorage.setItem('acc_tracker_tasks', JSON.stringify(tasks));
}

// Helpers for metric levels
export function getVolumeLabel(volume: number): { label: string; bg: string; text: string } {
  if (volume <= 30) {
    return { label: `Ít (${volume})`, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-700' };
  } else if (volume <= 70) {
    return { label: `Trung bình (${volume})`, bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-700' };
  } else {
    return { label: `Nhiều (${volume})`, bg: 'bg-rose-50 text-rose-700 border-rose-200', text: 'text-rose-700' };
  }
}

export function getCompletionLabel(completion: number, isDone: boolean): { label: string; bg: string; text: string } {
  if (!isDone) {
    return { label: 'Chưa đánh giá', bg: 'bg-slate-100 text-slate-500 border-slate-200', text: 'text-slate-500' };
  }
  if (completion <= 70) {
    return { label: `Không đạt (${completion}%)`, bg: 'bg-rose-50 text-rose-700 border-rose-200', text: 'text-rose-700 font-medium' };
  } else if (completion <= 90) {
    return { label: `Đạt (${completion}%)`, bg: 'bg-blue-50 text-blue-700 border-blue-200', text: 'text-blue-700 font-medium' };
  } else {
    return { label: `Tốt (${completion}%)`, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-700 font-medium' };
  }
}
