
export type Language = 'en' | 'te';

export enum DiagnosisStatus {
  HEALTHY = 'HEALTHY',
  DISEASED = 'DISEASED',
  UNKNOWN = 'UNKNOWN'
}

export interface Treatment {
  type: string; // e.g., "Chemical", "Organic", "Cultural"
  instruction: string;
}

export interface AnalysisResult {
  status: DiagnosisStatus;
  plantName: string;
  diseaseName?: string;
  confidence: number;
  description: string;
  symptoms: string[];
  treatments: Treatment[];
  preventativeMeasures: string[];
}

export interface HistoryItem extends AnalysisResult {
  id: string;
  timestamp: number;
  thumbnail: string; // Base64 image
}

export interface AppState {
  image: string | null; // Base64 string
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
  view: 'home' | 'history' | 'profile';
  language: Language;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const TRANSLATIONS = {
  en: {
    appTitle: "AgroScan AI",
    scan: "Scan",
    history: "History",
    profile: "My Account",
    scanPlant: "Scan Plant",
    tapToCapture: "Tap to capture",
    analyzing: "Analyzing Plant Health...",
    analyzingDesc: "Our AI is examining the leaves for signs of disease.",
    results: "Instant Results",
    advice: "Expert Advice",
    accuracy: "High Accuracy",
    tryAgain: "Try Again",
    scanAnother: "Scan Another Plant",
    treatment: "Recommended Treatment",
    prevention: "Prevention Tips",
    symptoms: "Detected Symptoms",
    confidence: "Confidence",
    unknown: "Unknown",
    healthy: "Healthy",
    diseased: "Diseased",
    cameraError: "Camera not accessible. Please upload.",
    useUpload: "Upload Image",
    startCamera: "Start Camera",
    capture: "Take Photo",
    switchCamera: "Switch Camera",
    clearHistory: "Clear History",
    noHistory: "No History Yet",
    introTitle: "Diagnose Your Plants",
    introSubtitle: "in Seconds",
    introDesc: "Detect diseases, pests, and nutrient deficiencies instantly.",
    noHistoryDesc: "Scanned plants will appear here automatically.",
    guestUser: "Guest Farmer",
    memberStatus: "Free Plan",
    totalScans: "Total Scans",
    healthyPlants: "Healthy Plants",
    diseasedPlants: "Diseased Plants",
    yourStats: "Your Statistics"
  },
  te: {
    appTitle: "అగ్రోకాన్ AI",
    scan: "స్కాన్",
    history: "చరిత్ర",
    profile: "నా ఖాతా",
    scanPlant: "మొక్కను స్కాన్ చేయండి",
    tapToCapture: "ఫోటో తీయడానికి నొక్కండి",
    analyzing: "విశ్లేషిస్తోంది...",
    analyzingDesc: "AI మీ మొక్క ఆరోగ్యాన్ని పరీక్షిస్తోంది...",
    results: "ఫలితాలు",
    advice: "సలహా",
    accuracy: "కచ్చితత్వం",
    tryAgain: "మళ్ళీ ప్రయత్నించండి",
    scanAnother: "మరొక మొక్కను స్కాన్ చేయండి",
    treatment: "చికిత్స విధానం",
    prevention: "నివారణ చర్యలు",
    symptoms: "లక్షణాలు",
    confidence: "నమ్మకం",
    unknown: "తెలియదు",
    healthy: "ఆరోగ్యంగా ఉంది",
    diseased: "వ్యాధి సోకింది",
    cameraError: "కెమెరా పనిచేయట్లేదు. ఫోటో అప్‌లోడ్ చేయండి.",
    useUpload: "ఫోటో అప్‌లోడ్",
    startCamera: "కెమెరా ఆన్ చేయండి",
    capture: "ఫోటో తీయండి",
    switchCamera: "కెమెరా మార్చండి",
    clearHistory: "చరిత్రను తొలగించు",
    noHistory: "చరిత్ర లేదు",
    introTitle: "మొక్కల ఆరోగ్యాన్ని",
    introSubtitle: "వెంటనే తెలుసుకోండి",
    introDesc: "వ్యాధులు మరియు చీడపీడలను వెంటనే గుర్తించండి.",
    noHistoryDesc: "మీరు స్కాన్ చేసిన మొక్కలు ఇక్కడ కనిపిస్తాయి.",
    guestUser: "అతిథి రైతు",
    memberStatus: "ఉచిత ప్లాన్",
    totalScans: "మొత్తం స్కాన్‌లు",
    healthyPlants: "ఆరోగ్యకరమైనవి",
    diseasedPlants: "వ్యాధి సోకినవి",
    yourStats: "మీ గణాంకాలు"
  }
};
