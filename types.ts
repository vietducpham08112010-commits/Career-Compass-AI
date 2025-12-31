
export enum ViewType {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  VOICE = 'VOICE',
  AUTH = 'AUTH'
}

export type Language = 'vi';

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastUpdated: Date;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  avatarSeed: string;
  language: Language;
}

export const careerQuotes = [
  { text: "Chọn một công việc bạn yêu thích, và bạn sẽ không bao giờ phải làm việc một ngày nào trong đời.", author: "Khổng Tử" },
  { text: "Tương lai thuộc về những người tin vào vẻ đẹp của những giấc mơ của mình.", author: "Eleanor Roosevelt" },
  { text: "Cách tốt nhất để dự đoán tương lai là tạo ra nó.", author: "Peter Drucker" },
  { text: "Công việc của bạn sẽ lấp đầy một phần lớn cuộc đời, và cách duy nhất để thực sự hài lòng là làm những gì bạn tin là tuyệt vời.", author: "Steve Jobs" },
  { text: "Đừng bao giờ từ bỏ ước mơ chỉ vì mất quá nhiều thời gian để thực hiện. Thời gian vẫn sẽ trôi đi dù bạn có làm gì.", author: "Earl Nightingale" }
];

export const thinkingMessages = {
  vi: [
    "Đang xoay kim la bàn tìm hướng đi cho bạn...",
    "Đang kết nối với tri thức nghề nghiệp tương lai...",
    "Đang phân tích các mảnh ghép tiềm năng của bạn...",
    "Đang tối ưu lộ trình thành công...",
    "Chờ chút, la bàn đang chỉ về phía cơ hội mới..."
  ]
};

export const loadingSteps = {
  vi: [
    "Đang hiệu chuẩn kim la bàn định hướng...",
    "Đang thiết lập kết nối Gemini AI...",
    "Đang đồng bộ hóa trí tuệ nhân tạo...",
    "Đang phân tích xu hướng thị trường 2025...",
    "Sẵn sàng kiến tạo tương lai cùng bạn!"
  ]
};

export const translations = {
  vi: {
    appTitle: "CAREER COMPASS AI",
    tagline: "Kiến tạo lộ trình sự nghiệp tương lai",
    signIn: "Đăng nhập hệ thống",
    signUp: "Tạo tài khoản mới",
    guestSignIn: "Vào chế độ Khách",
    googleSignIn: "Kết nối qua Google",
    alreadyHaveAccount: "Đã là thành viên?",
    dontHaveAccount: "Chưa có tài khoản?",
    forgotPassword: "Quên thông tin truy cập?",
    backToLogin: "Trở lại đăng nhập",
    sendRecovery: "Gửi mã khôi phục",
    recoverySent: "Kiểm tra hòm thư của bạn!",
    wrongPassword: "Mật khẩu không khớp.",
    homeTitle: "BẢNG ĐIỀU KHIỂN",
    coachTitle: "Tư vấn Gemini",
    voiceTitle: "Hội thoại trực tiếp",
    signOut: "Đăng xuất",
    onlineStatus: "AI đang hoạt động",
    inputPlaceholder: "Nhập tin nhắn hoặc bật Mic để nói chuyện...",
    voiceStart: "BẮT ĐẦU TƯ VẤN",
    voiceEnd: "DỪNG HỘI THOẠI",
    connecting: "ĐANG KẾT NỐI...",
    listening: "ĐANG LẮNG NGHE",
    ready: "HỆ THỐNG SẴN SÀNG",
    analyzing: "AI ĐANG PHÂN TÍCH",
    welcomeMsg: "Chào {name}! Tôi là Career Compass AI, người bạn đồng hành trong sự nghiệp của bạn. Bạn đang cần tôi tư vấn điều gì hôm nay?",
    disclaimer: "Mọi lời khuyên của AI chỉ mang tính chất tham khảo cho lộ trình.",
    language: "Ngôn ngữ",
    heroGreeting: "Kiến tạo tương lai cùng",
    heroSubtitle: "Hợp tác cùng Google Gemini Conversational AI để xây dựng lộ trình sự nghiệp thông minh và hiện đại nhất.",
    chatCardTitle: "Hội thoại Trí tuệ",
    chatCardDesc: "Tương tác đa phương thức qua văn bản và giọng nói với AI hướng nghiệp.",
    voiceCardTitle: "Hội thoại Trực tiếp",
    voiceCardDesc: "Thảo luận bằng giọng nói tự nhiên, phản hồi siêu nhanh từ Gemini Live.",
    exploreMore: "Bắt đầu hành trình",
    chatHistory: "Lịch sử tư vấn",
    newChat: "TƯ VẤN MỚI",
    emptyHistory: "Chưa có dữ liệu",
    trending: "Xu hướng nghề nghiệp 2025",
    careerPhilosophy: "Triết lý sự nghiệp",
    strategyMindset: "Tư duy chiến lược",
    aiCoachActive: "Gemini AI Online",
    startTalk: "BẮT ĐẦU TƯ VẤN",
    stop: "DỪNG",
    backToChat: "QUAY LẠI CHẾ ĐỘ CHAT",
    suggestions: {
      scores: "Kiểm tra năng lực",
      trending: "Nghề nào triển vọng?",
      roadmap: "Lộ trình thăng tiến",
      skills: "Kỹ năng cần có"
    }
  }
};
