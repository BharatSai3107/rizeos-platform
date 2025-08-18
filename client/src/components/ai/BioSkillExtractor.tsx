import React, { useState } from 'react';
import { Sparkles, Upload, AlertCircle, Loader2, CheckCircle } from 'lucide-react';

interface BioSkillExtractorProps {
  bioText: string;
  onSkillsDetected: (skills: string[]) => void;
  onBioReplace?: (newBio: string) => void;
}

const BioSkillExtractor: React.FC<BioSkillExtractorProps> = ({ bioText, onSkillsDetected, onBioReplace }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState<string>('');

  const geminiKey = (process.env.REACT_APP_GEMINI_API_KEY || '').trim();

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsText(file);
    });
  };

  const readPdfAsText = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    // Use legacy build which allows setting worker via CDN to avoid bundling
    const pdfjsLib: any = await import('pdfjs-dist');
    // Use a stable CDN worker to avoid CRA worker config
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
    const task = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await task.promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = (content.items || []).map((it: any) => it.str || '').join(' ');
      text += `\n${strings}`;
    }
    return text.trim();
  };

  const handleUploadBio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setError(null);
      setInfo(null);
      const file = e.target.files?.[0];
      if (!file) return;
      let text = '';
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        text = await readPdfAsText(file);
      } else if (/\.(txt|md|markdown)$/i.test(file.name)) {
        text = await readFileAsText(file);
      } else {
        setError('Unsupported file type. Please upload a .pdf, .txt or .md file.');
        return;
      }
      onBioReplace?.(text);
      setInfo('Bio loaded from file. You can now analyze to extract skills.');
    } catch (err: any) {
      setError('Failed to read file');
    }
  };

  const handleUploadResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setError(null);
      setInfo(null);
      const file = e.target.files?.[0];
      if (!file) return;
      let text = '';
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        text = await readPdfAsText(file);
      } else if (/\.(txt|md|markdown)$/i.test(file.name)) {
        text = await readFileAsText(file);
      } else {
        setError('Unsupported resume type. Please upload a .pdf, .txt or .md file.');
        return;
      }
      setResumeText(text);
      setInfo('Resume text loaded. The AI will combine bio + resume to extract skills.');
    } catch (err: any) {
      setError('Failed to read resume file');
    }
  };

  const analyzeBio = async () => {
    if (!bioText || !bioText.trim()) {
      setError('Please enter or upload your bio first.');
      return;
    }
    if (!geminiKey) {
      setError('Gemini API key is not configured. Set REACT_APP_GEMINI_API_KEY in the client environment.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setInfo(null);

    const prompt = `You are an expert career coach. Extract the top 10 professional skills from the user's bio and resume text below.
Return STRICT JSON with the shape: { "skills": string[] } where each string is a concise skill name (e.g., "React", "Node.js", "Project Management").
Avoid duplicates and keep it domain relevant.

Bio:\n${bioText}\n\nResume:\n${resumeText}`;

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }]
            }
          ]
        })
      });

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

      let parsed: string[] = [];
      try {
        const json = JSON.parse(text);
        parsed = Array.isArray(json?.skills) ? json.skills : [];
      } catch {
        // Fallback: try to parse simple list from text
        parsed = text
          .split(/\n|,|\u2022|-/)
          .map((s: string) => s.trim())
          .filter(Boolean)
          .slice(0, 10);
      }

      // De-duplicate and normalize
      const unique = Array.from(new Set(parsed.map(s => s.replace(/^[\-•\s]+/, '')).filter(Boolean)));
      if (unique.length === 0) {
        setError('AI did not return any skills. Try refining your bio.');
      } else {
        onSkillsDetected(unique);
        setInfo('Top skills extracted from your bio.');
      }
    } catch (err: any) {
      setError('Failed to analyze bio with Gemini.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span className="text-white font-medium">Bio → Top Skills (AI)</span>
        </div>
        <label className="text-sm text-blue-400 hover:text-blue-300 cursor-pointer inline-flex items-center gap-2">
          <Upload className="w-4 h-4" />
          <span>Upload Bio (.pdf/.txt/.md)</span>
          <input type="file" accept=".pdf,.txt,.md,.markdown,application/pdf" className="hidden" onChange={handleUploadBio} />
        </label>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-gray-300 text-sm">Optional: Include Resume</span>
        </div>
        <label className="text-sm text-blue-400 hover:text-blue-300 cursor-pointer inline-flex items-center gap-2">
          <Upload className="w-4 h-4" />
          <span>Upload Resume (.pdf/.txt/.md)</span>
          <input type="file" accept=".pdf,.txt,.md,.markdown,application/pdf" className="hidden" onChange={handleUploadResume} />
        </label>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={analyzeBio}
          disabled={isAnalyzing}
          className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded-lg hover:from-purple-600 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
        >
          {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isAnalyzing ? 'Analyzing...' : 'Extract Top Skills'}</span>
        </button>
        {info && (
          <div className="flex items-center gap-2 text-green-400 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>{info}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default BioSkillExtractor;


