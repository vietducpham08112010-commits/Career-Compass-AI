
export enum ViewType {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  VOICE = 'VOICE',
  AUTH = 'AUTH'
}

export type Language = 'en' | 'vi';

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
    "Tôi đang phác thảo tương lai cho bạn...",
    "Đang tìm kiếm những mảnh ghép phù hợp nhất...",
    "Đang phân tích xu hướng thị trường lao động 2025...",
    "Đang kết nối thế mạnh của bạn với cơ hội thực tế...",
    "Chờ chút nhé, tôi đang tối ưu lộ trình dành riêng cho bạn..."
  ],
  en: [
    "I'm sketching your future...",
    "Finding the perfect career puzzle pieces...",
    "Analyzing global labor market trends...",
    "Connecting your strengths with real opportunities...",
    "Hang tight, I'm optimizing your personalized roadmap..."
  ]
};

export const translations = {
  vi: {
    appTitle: "Career Compass AI",
    tagline: "Định hình lộ trình tương lai",
    signIn: "Đăng nhập",
    signUp: "Đăng ký",
    guestSignIn: "Vào với tư cách Khách",
    googleSignIn: "Tiếp tục với Google",
    alreadyHaveAccount: "Đã có tài khoản?",
    dontHaveAccount: "Chưa có tài khoản?",
    homeTitle: "Tổng quan",
    coachTitle: "Tư vấn chiến lược",
    voiceTitle: "Hội thoại trực tiếp",
    signOut: "Đăng xuất",
    onlineStatus: "Đang hoạt động",
    inputPlaceholder: "Chia sẻ mong muốn hoặc thế mạnh của bạn...",
    voiceStart: "BẮT ĐẦU TRÒ TRUYỆN",
    voiceEnd: "DỪNG HỘI THOẠI",
    connecting: "ĐANG KẾT NỐI...",
    listening: "ĐANG LẮNG NGHE",
    ready: "SẴN SÀNG",
    analyzing: "ĐANG PHÂN TÍCH",
    welcomeMsg: "Chào {name}! Tôi là Career Compass AI. Hãy để tôi đồng hành cùng bạn trên hành trình chinh phục những nấc thang sự nghiệp nhé.",
    disclaimer: "Career Compass AI có thể đưa ra thông tin không chính xác, hãy kiểm tra kỹ các thông tin quan trọng.",
    language: "Ngôn ngữ",
    heroGreeting: "Kiến tạo tương lai cùng",
    heroSubtitle: "Khai phá tiềm năng vô hạn và đón đầu những ngành nghề dẫn dắt thế giới cùng trí tuệ nhân tạo tiên phong.",
    chatCardTitle: "Khám phá tiềm năng",
    chatCardDesc: "Tìm hiểu sâu về các lĩnh vực và lộ trình thăng tiến qua hội thoại tin nhắn thông thái.",
    voiceCardTitle: "Tư vấn chuyên sâu",
    voiceCardDesc: "Thảo luận trực tiếp bằng giọng nói để giải quyết các băn khoăn về tương lai một cách nhanh chóng.",
    exploreMore: "Khám phá ngay",
    chatHistory: "Lịch sử định hướng",
    newChat: "Tư vấn mới",
    emptyHistory: "Chưa có dữ liệu",
    trending: "Ngành nghề xu hướng 2025",
    careerPhilosophy: "Triết lý sự nghiệp",
    strategyMindset: "Tư duy chiến lược",
    aiCoachActive: "AI COACH ĐANG HOẠT ĐỘNG",
    startTalk: "BẮT ĐẦU NÓI",
    stop: "DỪNG",
    suggestions: {
      scores: "Kiểm tra điểm số",
      trending: "Nghề nào đang hot?",
      roadmap: "Lộ trình thăng tiến",
      skills: "Kỹ năng cần thiết"
    }
  },
  en: {
    appTitle: "Career Compass AI",
    tagline: "Defining Your Future",
    signIn: "Sign In",
    signUp: "Sign Up",
    guestSignIn: "Continue as Guest",
    googleSignIn: "Continue with Google",
    alreadyHaveAccount: "Already have an account?",
    dontHaveAccount: "Don't have an account?",
    homeTitle: "Dashboard",
    coachTitle: "Strategic Coaching",
    voiceTitle: "Live Chat",
    signOut: "Logout",
    onlineStatus: "Online",
    inputPlaceholder: "Share your vision or core strengths...",
    voiceStart: "START DIALOGUE",
    voiceEnd: "END SESSION",
    connecting: "CONNECTING...",
    listening: "LISTENING",
    ready: "READY",
    analyzing: "ANALYZING",
    welcomeMsg: "Hi {name}! I'm Career Compass AI. Let me be your companion in conquering your professional milestones.",
    disclaimer: "Career Compass AI may provide inaccurate information, so please double-check important responses.",
    language: "Language",
    heroGreeting: "Creating the future with",
    heroSubtitle: "Unlock your infinite potential and catch the wave of leading industries with pioneering AI technology.",
    chatCardTitle: "Potential Discovery",
    chatCardDesc: "Deep dive into fields and growth potential through text-based strategic dialogue.",
    voiceCardTitle: "Strategic Talk",
    voiceCardDesc: "Talk directly to resolve doubts about your long-term career path instantly.",
    exploreMore: "Explore Now",
    chatHistory: "History",
    newChat: "New Session",
    emptyHistory: "No data found",
    trending: "Trending Careers 2025",
    careerPhilosophy: "Career Philosophy",
    strategyMindset: "Strategic Mindset",
    aiCoachActive: "AI COACH ACTIVE",
    startTalk: "START TALKING",
    stop: "STOP",
    suggestions: {
      scores: "Check scores",
      trending: "What's hot now?",
      roadmap: "Career path",
      skills: "Skills needed"
    }
  }
};
