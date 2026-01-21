import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Video, History, BarChart2, FileText, 
  Zap, Settings, Bell, ChevronRight, TrendingUp, 
  TrendingDown, Eye, Activity, Mic, Brain, Play,
  Upload, X, CheckCircle, Loader, AlertCircle, Sparkles,
  Target, Award, Search, User, CreditCard, Calendar, Filter
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase'; // Ensure this path is correct
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as pdfjsLib from 'pdfjs-dist';

// Fix worker source
// Use a fixed version (3.11.174) to prevent version mismatch errors
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

// --- CONFIGURATION ---
const CLOUDINARY_CLOUD_NAME = "dyyuwsxqs"; 
const CLOUDINARY_UPLOAD_PRESET = "resume_upload"; 
const GEMINI_API_KEY = "AIzaSyBviVV4tzwsSUhjvDL3uIe_p9YR7CjJZEg";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// --- HELPER: Extract Text for Gemini ---
const extractTextFromPDF = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }
  return fullText;
};

// --- Mock Data (Kept for non-resume tabs) ---
const performanceData = [
  { day: 'Mon', score: 65 }, { day: 'Tue', score: 72 }, { day: 'Wed', score: 68 },
  { day: 'Thu', score: 85 }, { day: 'Fri', score: 82 }, { day: 'Sat', score: 90 }, { day: 'Sun', score: 94 },
];

const skillData = [
  { subject: 'Communication', A: 120, fullMark: 150 }, { subject: 'Tech Clarity', A: 98, fullMark: 150 },
  { subject: 'Body Lang', A: 86, fullMark: 150 }, { subject: 'Eye Contact', A: 99, fullMark: 150 },
  { subject: 'Tone', A: 85, fullMark: 150 }, { subject: 'Confidence', A: 65, fullMark: 150 },
];

const mockHistory = [
  { id: 1, type: 'Technical (React)', date: '2023-10-24', duration: '45m', score: 92, status: 'Completed', feedback: 'Great hook usage.' },
  { id: 2, type: 'Behavioral', date: '2023-10-22', duration: '30m', score: 78, status: 'Completed', feedback: 'Improve STAR method.' },
  { id: 3, type: 'System Design', date: '2023-10-20', duration: '60m', score: 0, status: 'In Progress', feedback: 'Pending...' },
];

const mockFeedback = [
  { category: 'Voice', title: 'Pacing Issue', desc: 'You tend to speak too fast (160wpm) when explaining complex topics.', severity: 'medium' },
  { category: 'Visual', title: 'Low Eye Contact', desc: 'Eye contact dropped to 40% during the coding challenge section.', severity: 'high' },
  { category: 'Content', title: 'Strong Structure', desc: 'Your use of the STAR method in behavioral questions was excellent.', severity: 'positive' },
];

// --- Helper Functions ---
const getColorClasses = (color) => {
  const variants = {
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', hover: 'group-hover:bg-purple-500/20', stroke: '#a855f7' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', hover: 'group-hover:bg-blue-500/20', stroke: '#3b82f6' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', hover: 'group-hover:bg-cyan-500/20', stroke: '#22d3ee' },
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', hover: 'group-hover:bg-emerald-500/20', stroke: '#10b981' },
    red: { bg: 'bg-red-500/10', text: 'text-red-400', hover: 'group-hover:bg-red-500/20', stroke: '#ef4444' },
  };
  return variants[color] || variants.purple;
};

// --- Animations ---
const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 50 } } };

// --- Reusable Components ---
const SidebarItem = ({ icon: Icon, label, id, active, onClick }) => (
  <div onClick={() => onClick(id)} className={`group flex items-center p-3 my-1 rounded-xl cursor-pointer transition-all duration-300 ${active ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-l-4 border-cyan-400 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
    <Icon size={20} className={`${active ? 'text-cyan-400' : 'group-hover:text-purple-400 transition-colors'}`} />
    <span className="ml-3 font-medium text-sm tracking-wide">{label}</span>
  </div>
);

const MetricCard = ({ icon: Icon, label, value, trend, trendValue, color }) => {
  const styles = getColorClasses(color);
  return (
    <motion.div whileHover={{ y: -5 }} className="relative overflow-hidden bg-gray-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl group">
      <div className={`absolute top-0 right-0 w-24 h-24 ${styles.bg} rounded-full blur-2xl -mr-10 -mt-10 transition-all ${styles.hover}`} />
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-lg ${styles.bg} ${styles.text}`}><Icon size={22} /></div>
        {trend && (
          <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            {trend === 'up' ? <TrendingUp size={12} className="mr-1"/> : <TrendingDown size={12} className="mr-1"/>}{trendValue}
          </div>
        )}
      </div>
      <h3 className="text-3xl font-bold text-white mb-1">{value}</h3>
      <p className="text-gray-400 text-sm font-medium">{label}</p>
    </motion.div>
  );
};

const UploadModal = ({ isOpen, onClose, onUpload }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e) => { if (e.target.files[0]) setFile(e.target.files[0]); };
  
  const handleUploadClick = async () => {
    if (!file) return;
    setUploading(true);
    await onUpload(file);
    setUploading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#0a0a0a] border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={20} /></button>
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-400"><Upload size={32} /></div>
          <h2 className="text-2xl font-bold text-white">Upload Resume</h2>
          <p className="text-gray-400 text-sm mt-2">Upload your PDF resume to unlock personalized analysis.</p>
        </div>
        <div className="border-2 border-dashed border-gray-700 hover:border-purple-500/50 rounded-xl p-8 mb-6 transition-colors text-center cursor-pointer relative">
          <input type="file" accept=".pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
          {file ? <div className="flex items-center justify-center gap-2 text-green-400 font-medium"><CheckCircle size={20} />{file.name}</div> : <span className="text-gray-500 text-sm">Drag & drop or click to browse</span>}
        </div>
        <button onClick={handleUploadClick} disabled={!file || uploading} className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${!file || uploading ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-900/20'}`}>
          {uploading ? <Loader className="animate-spin" /> : "Upload & Analyze"}
        </button>
      </motion.div>
    </div>
  );
};

const ScanningLoader = () => (
  <div className="flex flex-col items-center justify-center h-[60vh] relative overflow-hidden">
    <div className="w-64 h-80 border-2 border-cyan-500/30 rounded-lg relative bg-black/40 backdrop-blur-sm flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.1)]">
      <motion.div animate={{ top: ["0%", "100%", "0%"] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} className="absolute left-0 w-full h-1 bg-cyan-400 shadow-[0_0_15px_#22d3ee] z-10" />
      <FileText size={48} className="text-gray-600 opacity-50" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
    </div>
    <div className="mt-8 text-center space-y-2">
      <h3 className="text-xl font-bold text-white tracking-widest uppercase">Gemini is Analyzing</h3>
      <motion.p animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-cyan-400 text-sm font-mono">Reading Cloudinary File... Generating AI Score...</motion.p>
    </div>
  </div>
);

// --- Sub-Views (History, Feedback, Settings) ---
const HistoryView = () => (
  <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-white">Interview History</h2>
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm flex items-center gap-2 hover:bg-white/10"><Filter size={14}/> Filter</button>
      </div>
    </div>
    <div className="bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-white/5 border-b border-white/10 text-gray-400 text-sm uppercase tracking-wider">
            <th className="p-4 font-medium">Type</th>
            <th className="p-4 font-medium">Date</th>
            <th className="p-4 font-medium">Score</th>
            <th className="p-4 font-medium">Status</th>
            <th className="p-4 font-medium">Action</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {mockHistory.map((item) => (
            <motion.tr key={item.id} variants={itemVariants} className="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td className="p-4 flex items-center gap-3"><span className="font-semibold text-white">{item.type}</span></td>
              <td className="p-4 text-gray-400"><div className="flex items-center gap-2"><Calendar size={14}/> {item.date}</div></td>
              <td className="p-4"><span className={`font-bold ${item.score > 80 ? 'text-green-400' : 'text-yellow-400'}`}>{item.score > 0 ? `${item.score}%` : '--'}</span></td>
              <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-medium border ${item.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>{item.status}</span></td>
              <td className="p-4"><button className="text-gray-500 hover:text-white"><ChevronRight size={18} /></button></td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  </motion.div>
);

const FeedbackView = () => (
  <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="col-span-2 bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-white/10 p-8 rounded-3xl relative overflow-hidden">
        <Sparkles className="absolute top-6 right-6 text-yellow-400 animate-pulse" />
        <h2 className="text-2xl font-bold text-white mb-4">AI Analysis Summary</h2>
        <p className="text-gray-300 text-lg leading-relaxed">Based on your last sessions, your technical accuracy is high. However, focus on <span className="text-white font-bold">pacing</span> and <span className="text-purple-400">eye contact</span>.</p>
      </div>
      <div className="bg-gray-900/60 border border-white/10 p-6 rounded-3xl flex flex-col justify-center items-center text-center">
        <div className="w-20 h-20 rounded-full border-4 border-green-500/30 flex items-center justify-center mb-4 text-3xl font-bold text-green-400 relative">A-</div>
        <div className="text-sm text-gray-400 font-medium">Communication Grade</div>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mockFeedback.map((item, idx) => (
        <motion.div key={idx} variants={itemVariants} className={`p-6 rounded-2xl border ${item.severity === 'positive' ? 'bg-green-500/5 border-green-500/20' : item.severity === 'high' ? 'bg-red-500/5 border-red-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
          <div className="flex justify-between items-start mb-4"><span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${item.severity === 'positive' ? 'bg-green-500/20 text-green-400' : item.severity === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{item.category}</span></div>
          <h4 className="text-lg font-bold text-white mb-2">{item.title}</h4>
          <p className="text-sm text-gray-400">{item.desc}</p>
        </motion.div>
      ))}
    </div>
  </motion.div>
);

const SettingsView = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const tabs = [{ id: 'profile', label: 'Profile', icon: User }, { id: 'notifications', label: 'Notifications', icon: Bell }, { id: 'billing', label: 'Billing', icon: CreditCard }];
    return (
        <motion.div variants={containerVariants} initial="hidden" animate="show" className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1 space-y-2">
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id ? 'bg-white/10 text-white border border-white/10' : 'text-gray-400 hover:bg-white/5'}`}>
                        <tab.icon size={18} /> {tab.label}
                    </button>
                ))}
            </div>
            <div className="lg:col-span-3 bg-gray-900/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl min-h-[400px]">
                {activeTab === 'profile' && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold">P</div>
                            <div><h3 className="text-xl font-bold">Pradhyun</h3><p className="text-gray-400">Software Engineer</p></div>
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2"><label className="text-sm text-gray-400">Full Name</label><input type="text" defaultValue="Pradhyun" className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3" /></div>
                            <div className="space-y-2"><label className="text-sm text-gray-400">Email</label><input type="email" defaultValue="pradhyun@example.com" className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-3" /></div>
                        </div>
                        <button className="px-6 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200">Save Changes</button>
                    </div>
                )}
                {activeTab === 'notifications' && <div className="text-gray-400">Notification settings coming soon.</div>}
                {activeTab === 'billing' && <div className="text-center py-10"><Zap size={40} className="mx-auto text-yellow-400 mb-4"/><h3 className="text-2xl font-bold">Free Plan</h3><p className="text-gray-400 mb-6">Upgrade for unlimited interviews.</p><button className="px-6 py-2 bg-purple-600 rounded-lg font-bold">Upgrade to Pro</button></div>}
            </div>
        </motion.div>
    );
};

// --- MAIN DASHBOARD COMPONENT ---
export default function AuraDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(null); 
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [userName, setUserName] = useState("User");

  // 1. Fetch Real User Name
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
        if (user && user.displayName) {
            setUserName(user.displayName.split(" ")[0]); // Get first name
        }
    });
    return () => unsubscribe();
  }, []);

  // 2. Updated File Upload Logic (Cloudinary + Gemini)
  const handleFileUpload = async (file) => {
    if (!file) return;

    try {
        setActiveTab('resume');
        setAnalyzing(true);

        // A. Upload to Cloudinary
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET); 

        const uploadPromise = fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, 
            { method: "POST", body: formData }
        ).then(res => res.json());

        // B. Extract Text for Gemini (Parallel)
        const textPromise = extractTextFromPDF(file);

        // Wait for both
        const [uploadResult, extractedText] = await Promise.all([uploadPromise, textPromise]);
        
        // Save URL
        setResumeUrl(uploadResult.secure_url);
        console.log("Uploaded to:", uploadResult.secure_url);

        // C. Send Text to Gemini
        await generateGeminiAnalysis(extractedText);

    } catch (error) {
        console.error("Error processing file:", error);
        alert("Upload/Analysis failed. Please try again.");
        setAnalyzing(false);
    }
  };

  // 3. Gemini Analysis Logic
const generateGeminiAnalysis = async (resumeText) => {
    try {
      // 1. Initialize Gemini
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // 2. The Prompt
      const prompt = `
        You are an expert technical interviewer. Analyze this resume text:
        "${resumeText.substring(0, 8000)}" 
        
        Strictly return ONLY a JSON object. Do not add any markdown formatting.
        Structure:
        {
          "overallScore": Number (0-100),
          "ratings": [
            { "category": "ATS Compatibility", "score": Number (0-100) },
            { "category": "Technical Skills", "score": Number (0-100) },
            { "category": "Experience Impact", "score": Number (0-100) },
            { "category": "Education", "score": Number (0-100) }
          ],
          "summary": "Brief 2 sentence professional summary.",
          "feedback": [
            { "type": "critical", "text": "Critical issue 1" },
            { "type": "critical", "text": "Critical issue 2" },
            { "type": "strength", "text": "Strength 1" },
            { "type": "strength", "text": "Strength 2" }
          ]
        }
      `;

      // 3. Get Result
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const rawText = response.text();

      console.log("Raw Gemini Response:", rawText); // Check this in Console if it fails!

      // 4. CLEAN AND PARSE (The Fix)
      const cleanedText = cleanGeminiResponse(rawText);
      const jsonData = JSON.parse(cleanedText);

      // 5. Update State
      setResumeData(jsonData);
      setAnalyzing(false);

    } catch (error) {
      console.error("Gemini API Error:", error);
      alert("AI Analysis Failed: " + error.message);
      setAnalyzing(false);
    }
  };

  const handleStartInterview = () => {
    if (!resumeUrl) { setIsUploadModalOpen(true); } else { setActiveTab('interview'); }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-purple-500/30 overflow-hidden flex">
      <UploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} onUpload={handleFileUpload} />

      {/* Sidebar */}
      <aside className="w-64 bg-[#0a0a0a]/80 backdrop-blur-xl border-r border-white/5 flex flex-col h-screen sticky top-0 z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.4)]"><Brain size={18} className="text-white" /></div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">AURA</span>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" id="dashboard" active={activeTab === 'dashboard'} onClick={setActiveTab} />
          <div onClick={() => setIsUploadModalOpen(true)} className="group flex items-center p-3 my-1 rounded-xl cursor-pointer text-gray-400 hover:bg-white/5 hover:text-white transition-all">
             <Upload size={20} className="group-hover:text-green-400 transition-colors" />
             <span className="ml-3 font-medium text-sm tracking-wide">Upload Resume</span>
          </div>
          <SidebarItem icon={Video} label="Start Interview" id="interview" active={activeTab === 'interview'} onClick={handleStartInterview} />
          <SidebarItem icon={History} label="History" id="history" active={activeTab === 'history'} onClick={setActiveTab} />
          <SidebarItem icon={Zap} label="AI Feedback" id="feedback" active={activeTab === 'feedback'} onClick={setActiveTab} />
          <SidebarItem icon={FileText} label="Resume Analysis" id="resume" active={activeTab === 'resume'} onClick={setActiveTab} />
        </nav>
        <div className="p-4 border-t border-white/5">
            <SidebarItem icon={Settings} label="Settings" id="settings" active={activeTab === 'settings'} onClick={setActiveTab} />
            <div className="mt-4 flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 cursor-pointer hover:border-purple-500/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold">
                    {userName.charAt(0)}
                </div>
                <div className="flex-1"><p className="text-sm font-medium">{userName}</p><p className="text-xs text-gray-400">Free Plan</p></div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen relative scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-purple-900/10 via-blue-900/5 to-transparent pointer-events-none" />
        <header className="sticky top-0 z-40 px-8 py-5 bg-[#050505]/70 backdrop-blur-md border-b border-white/5 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold text-white capitalize">{activeTab === 'resume' ? 'Resume Intelligence' : activeTab}</h1>
            <p className="text-xs text-gray-400">{activeTab === 'resume' ? 'AI-powered insights extracted via Gemini' : 'Overview of your performance'}</p>
          </div>
          <div className="flex items-center gap-4">
             <button className="relative p-2 rounded-full hover:bg-white/10 transition-colors"><Bell size={20} className="text-gray-300" /><span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span></button>
             <button onClick={handleStartInterview} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-900/20 text-sm font-semibold transition-all"><Play size={16} fill="currentColor" /> Start New Interview</button>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
              <motion.div key="dash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                <div className="flex justify-between items-end">
                    <div><h2 className="text-3xl font-bold mb-2">Welcome back, {userName} 👋</h2><p className="text-gray-400">Your AI communication score has improved by <span className="text-green-400">+12%</span> this week.</p></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <MetricCard icon={Activity} label="Avg. AI Score" value="86/100" trend="up" trendValue="4.2%" color="purple" />
                    <MetricCard icon={Mic} label="Communication" value="Excellent" trend="up" trendValue="High" color="blue" />
                    <MetricCard icon={Eye} label="Eye Contact" value="92%" trend="down" trendValue="2.1%" color="cyan" />
                    <MetricCard icon={Brain} label="Confidence" value="High" trend="up" trendValue="Steady" color="emerald" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-gray-900/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl">
                    <div className="flex justify-between items-center mb-6"><h3 className="text-lg font-bold">Performance Trend</h3></div>
                    <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={performanceData}><defs><linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} /><Tooltip contentStyle={{backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px'}} itemStyle={{color: '#fff'}} /><Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" /></AreaChart></ResponsiveContainer></div>
                    </div>
                    <div className="bg-gray-900/60 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center">
                        <h3 className="text-lg font-bold w-full text-left mb-2">Skill Breakdown</h3>
                        <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><RadarChart cx="50%" cy="50%" outerRadius="70%" data={skillData}><PolarGrid stroke="#333" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 10 }} /><PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} /><Radar name="Pradhyun" dataKey="A" stroke="#22d3ee" strokeWidth={2} fill="#22d3ee" fillOpacity={0.3} /></RadarChart></ResponsiveContainer></div>
                    </div>
                </div>
              </motion.div>
            )}

            {/* RESUME TAB */}
            {activeTab === 'resume' && (
                <div className="space-y-6">
                  {!resumeUrl ? (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
                      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-24 h-24 bg-gradient-to-br from-gray-800 to-black rounded-2xl border border-white/10 flex items-center justify-center shadow-2xl relative">
                          <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
                          <FileText size={48} className="text-gray-400 relative z-10"/>
                      </motion.div>
                      <div>
                        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">No Resume Found</h2>
                        <p className="text-gray-400 max-w-md mt-2">Upload your resume to get a detailed AI analysis.</p>
                      </div>
                      <button onClick={() => setIsUploadModalOpen(true)} className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition shadow-[0_0_20px_rgba(255,255,255,0.3)]">Upload Resume</button>
                    </div>
                  ) : analyzing ? (
                      <ScanningLoader />
                  ) : analysisData ? (
                      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
                        {/* Score Section */}
                        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                             <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 p-6 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/20 blur-3xl rounded-full -mr-10 -mt-10" />
                                <div className="relative z-10 flex flex-col items-center">
                                    <h3 className="text-gray-400 font-medium mb-4 uppercase tracking-widest text-xs">Overall Score</h3>
                                    <div className="relative w-32 h-32 flex items-center justify-center">
                                         <svg className="transform -rotate-90 w-32 h-32"><circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-800" /><motion.circle initial={{ strokeDashoffset: 351 }} animate={{ strokeDashoffset: 351 - (analysisData.overallScore / 100) * 351 }} transition={{ duration: 2, ease: "easeOut" }} cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={351} strokeLinecap="round" className="text-purple-400 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]" /></svg>
                                         <span className="absolute text-4xl font-bold text-white">{analysisData.overallScore}</span>
                                    </div>
                                    <span className="mt-4 px-3 py-1 bg-white/5 rounded-full text-xs text-purple-300 border border-purple-500/20">Gemini Analyzed</span>
                                </div>
                             </div>
                             <div className="lg:col-span-2 bg-gray-900/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl relative overflow-hidden">
                                <div className="flex items-center gap-3 mb-4"><Sparkles className="text-yellow-400" size={24} /><h3 className="text-xl font-bold text-white">Gemini Insights</h3></div>
                                <p className="text-gray-300 leading-relaxed text-lg">{analysisData.description}</p>
                             </div>
                        </motion.div>
                        {/* Detailed Metrics */}
                        <motion.div variants={itemVariants}>
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Target size={20} className="text-cyan-400"/> Detailed Metrics</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {analysisData.ratings.map((item, idx) => (
                                    <motion.div key={idx} whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.03)" }} className="bg-[rgba(255,255,255,0.02)] p-4 rounded-xl border border-white/5 transition-all">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-gray-400 font-medium">{item.name}</span>
                                            <span className={`font-bold ${item.score >= 80 ? 'text-green-400' : item.score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{item.score}</span>
                                        </div>
                                        <div className="w-full bg-gray-800 h-1.5 rounded-full mb-3 overflow-hidden">
                                            <motion.div initial={{ width: 0 }} animate={{ width: `${item.score}%` }} transition={{ duration: 1, delay: 0.5 }} className={`h-full rounded-full ${item.score >= 80 ? 'bg-green-500' : item.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                                        </div>
                                        <p className="text-xs text-gray-500">{item.desc}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                        {/* Feedback Section */}
                        <motion.div variants={itemVariants} className="space-y-4">
                            <h3 className="text-lg font-bold flex items-center gap-2"><Award size={20} className="text-purple-400"/> Actionable Feedback</h3>
                            <div className="grid grid-cols-1 gap-4">
                                {analysisData.feedback.map((tip, idx) => (
                                    <div key={idx} className={`p-4 rounded-xl border flex items-start gap-4 ${tip.type === 'critical' ? 'bg-red-500/5 border-red-500/20' : tip.type === 'strength' ? 'bg-green-500/5 border-green-500/20' : 'bg-blue-500/5 border-blue-500/20'}`}>
                                        <div className={`mt-1 p-2 rounded-lg ${tip.type === 'critical' ? 'bg-red-500/20 text-red-400' : tip.type === 'strength' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                            {tip.type === 'critical' ? <AlertCircle size={18} /> : tip.type === 'strength' ? <CheckCircle size={18} /> : <Zap size={18} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white mb-1">{tip.title}</h4>
                                            <p className="text-sm text-gray-400 leading-relaxed">{tip.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                      </motion.div>
                  ) : null}
                </div>
            )}
            
            {activeTab === 'history' && <HistoryView />}
            {activeTab === 'feedback' && <FeedbackView />}
            {activeTab === 'settings' && <SettingsView />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}