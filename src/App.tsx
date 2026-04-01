import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  ShieldAlert, 
  Users, 
  BarChart3, 
  Info, 
  UserCircle, 
  ChevronRight, 
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  cn, 
  UserProfile, 
  calculateDivorceProbability, 
  calculateCompatibility, 
  getInterpretation,
  FEATURE_WEIGHTS
} from './lib/utils';

const DEFAULT_PROFILE: UserProfile = {
  gender: 'Male',
  age: 30,
  ageAtMarriage: 25,
  educationLevel: 4,
  employmentStatus: 0,
  incomeCategory: 1,
  clanType: 1,
  autonomy: 4,
  parentalInfluence: 2,
  clanApproval: 2,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'profile' | 'predictor' | 'recommender' | 'insights'>('profile');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [candidate, setCandidate] = useState<UserProfile>({ ...DEFAULT_PROFILE, gender: 'Female' });
  const [isMarried, setIsMarried] = useState(true);

  const divorceProb = useMemo(() => calculateDivorceProbability(profile), [profile]);
  const compatibility = useMemo(() => calculateCompatibility(profile, candidate), [profile, candidate]);

  const featureImportanceData = useMemo(() => [
    { name: 'Autonomy', value: 19.0, color: '#3b82f6' },
    { name: 'Clan Approval', value: 17.8, color: '#3b82f6' },
    { name: 'Parental Influence', value: 16.4, color: '#3b82f6' },
    { name: 'Marriage Age', value: 13.9, color: '#10b981' },
    { name: 'Income', value: 9.5, color: '#f59e0b' },
    { name: 'Education', value: 7.9, color: '#10b981' },
    { name: 'Employment', value: 6.2, color: '#f59e0b' },
    { name: 'Current Age', value: 4.6, color: '#10b981' },
    { name: 'Clan Type', value: 3.0, color: '#3b82f6' },
    { name: 'Gender', value: 2.0, color: '#10b981' },
  ], []);

  const renderProfileForm = (data: UserProfile, setData: (d: UserProfile) => void, title: string) => (
    <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
        <UserCircle className="w-6 h-6 text-blue-600" />
        {title}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Gender</label>
          <div className="flex gap-2">
            {['Male', 'Female'].map((g) => (
              <button
                key={g}
                onClick={() => setData({ ...data, gender: g as any })}
                className={cn(
                  "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
                  data.gender === g ? "bg-blue-600 text-white shadow-md" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Education Level</label>
          <select
            value={data.educationLevel}
            onChange={(e) => setData({ ...data, educationLevel: parseInt(e.target.value) as any })}
            className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value={0}>No formal schooling</option>
            <option value={1}>Primary</option>
            <option value={2}>Secondary</option>
            <option value={3}>Diploma</option>
            <option value={4}>University Degree</option>
            <option value={5}>Postgraduate</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Age</label>
          <input
            type="number"
            value={data.age}
            onChange={(e) => setData({ ...data, age: parseInt(e.target.value) })}
            className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Age at Marriage</label>
          <input
            type="number"
            value={data.ageAtMarriage}
            onChange={(e) => setData({ ...data, ageAtMarriage: parseInt(e.target.value) })}
            className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Employment Status</label>
          <select
            value={data.employmentStatus}
            onChange={(e) => setData({ ...data, employmentStatus: parseInt(e.target.value) as any })}
            className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
          >
            <option value={0}>Employed</option>
            <option value={1}>Self-Employed</option>
            <option value={2}>Unemployed</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Income Category</label>
          <select
            value={data.incomeCategory}
            onChange={(e) => setData({ ...data, incomeCategory: parseInt(e.target.value) as any })}
            className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
          >
            <option value={0}>Low (Under $200)</option>
            <option value={1}>Middle ($200 - $500)</option>
            <option value={2}>High (Over $500)</option>
          </select>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Cultural Factors (1-5 Scale)</h4>
        
        <div className="space-y-4">
          {[
            { key: 'autonomy', label: 'Spouse Choice Autonomy', desc: 'I chose my spouse primarily through my own preference.' },
            { key: 'parentalInfluence', label: 'Parental Influence', desc: 'My parents/elders had the final say in selecting my spouse.' },
            { key: 'clanApproval', label: 'Clan Approval Requirement', desc: 'Approval from clan elders was essential for the marriage.' },
          ].map((item) => (
            <div key={item.key} className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">{item.label}</label>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{data[item.key as keyof UserProfile]}/5</span>
              </div>
              <p className="text-xs text-gray-500 mb-2">{item.desc}</p>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={data[item.key as keyof UserProfile] as number}
                onChange={(e) => setData({ ...data, [item.key]: parseInt(e.target.value) })}
                className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-gray-400 px-1">
                <span>Strongly Disagree</span>
                <span>Strongly Agree</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <Heart className="w-6 h-6 text-white" fill="currentColor" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">Hargeisa Marital Advisor</h1>
              <p className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-1">MSc Research Implementation</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {[
              { id: 'profile', icon: UserCircle, label: 'Profile' },
              { id: 'predictor', icon: ShieldAlert, label: 'Predictor' },
              { id: 'recommender', icon: Users, label: 'Recommender' },
              { id: 'insights', icon: BarChart3, label: 'Insights' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  activeTab === tab.id ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-blue-600 rounded-2xl p-8 text-white shadow-xl shadow-blue-100 relative overflow-hidden">
                  <div className="relative z-10">
                    <h2 className="text-3xl font-bold mb-2">Welcome to the Advisor</h2>
                    <p className="text-blue-100 max-w-md">
                      This tool uses machine learning to analyze marital stability factors specific to the Hargeisa cultural context.
                    </p>
                    <div className="mt-6 flex gap-4">
                      <button 
                        onClick={() => setIsMarried(true)}
                        className={cn(
                          "px-6 py-2 rounded-full text-sm font-bold transition-all",
                          isMarried ? "bg-white text-blue-600" : "bg-blue-500 text-white border border-blue-400"
                        )}
                      >
                        I am Married
                      </button>
                      <button 
                        onClick={() => setIsMarried(false)}
                        className={cn(
                          "px-6 py-2 rounded-full text-sm font-bold transition-all",
                          !isMarried ? "bg-white text-blue-600" : "bg-blue-500 text-white border border-blue-400"
                        )}
                      >
                        I am Single
                      </button>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full -mr-20 -mt-20 blur-3xl opacity-50"></div>
                </div>

                {renderProfileForm(profile, setProfile, "My Personal Profile")}
              </div>

              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Stats</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-sm text-gray-600">Marriage Age</span>
                      <span className="font-bold">{profile.ageAtMarriage} yrs</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-sm text-gray-600">Autonomy Score</span>
                      <span className="font-bold text-blue-600">{profile.autonomy}/5</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <span className="text-sm text-gray-600">Clan Influence</span>
                      <span className="font-bold text-orange-600">{profile.clanApproval}/5</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-2 text-blue-700 mb-3">
                    <Info className="w-5 h-5" />
                    <span className="font-bold text-sm">Research Fact</span>
                  </div>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    Research in Hargeisa shows that <strong>Spouse Choice Autonomy</strong> is the #1 predictor of marital stability, accounting for 19% of the model's predictive power.
                  </p>
                </div>

                <button 
                  onClick={() => setActiveTab(isMarried ? 'predictor' : 'recommender')}
                  className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2 group"
                >
                  {isMarried ? 'View Stability Prediction' : 'Find Compatibility'}
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'predictor' && (
            <motion.div
              key="predictor"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-3xl mx-auto space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold">Marital Stability Analysis</h2>
                <p className="text-gray-500">Based on your profile and cultural factors</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden">
                <div className="flex flex-col items-center text-center space-y-6 relative z-10">
                  <div className="relative w-48 h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Risk', value: divorceProb },
                            { name: 'Stability', value: 1 - divorceProb }
                          ]}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          startAngle={90}
                          endAngle={450}
                        >
                          <Cell fill={divorceProb > 0.6 ? '#ef4444' : divorceProb > 0.4 ? '#f59e0b' : '#10b981'} />
                          <Cell fill="#f3f4f6" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black">{Math.round((1 - divorceProb) * 100)}%</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Stability Score</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className={cn(
                      "inline-flex items-center gap-2 px-4 py-1 rounded-full text-sm font-bold",
                      divorceProb < 0.3 ? "bg-green-100 text-green-700" : 
                      divorceProb < 0.6 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                    )}>
                      {divorceProb < 0.3 ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      {divorceProb < 0.3 ? "High Stability Profile" : 
                       divorceProb < 0.6 ? "Moderate Stability Risk" : "Elevated Stability Risk"}
                    </div>
                    <p className="text-gray-600 max-w-md mx-auto text-sm leading-relaxed">
                      Your profile indicates a {Math.round(divorceProb * 100)}% probability of marital dissolution based on the Hargeisa study parameters.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-red-500" />
                    Risk Factors
                  </h3>
                  <ul className="space-y-3">
                    {profile.autonomy < 3 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-red-500 font-bold">•</span>
                        Low choice autonomy in spouse selection increases long-term risk.
                      </li>
                    )}
                    {profile.clanApproval > 3 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-red-500 font-bold">•</span>
                        High clan elder involvement can create external pressure on the union.
                      </li>
                    )}
                    {profile.ageAtMarriage < 22 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-red-500 font-bold">•</span>
                        Early marriage age (under 22) is statistically linked to higher instability.
                      </li>
                    )}
                  </ul>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    Protective Factors
                  </h3>
                  <ul className="space-y-3">
                    {profile.autonomy >= 4 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-green-500 font-bold">•</span>
                        High personal choice leads to greater emotional investment.
                      </li>
                    )}
                    {profile.incomeCategory === 2 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-green-500 font-bold">•</span>
                        Higher economic stability reduces household stress.
                      </li>
                    )}
                    {profile.educationLevel >= 4 && (
                      <li className="text-sm flex gap-2 text-gray-600">
                        <span className="text-green-500 font-bold">•</span>
                        University education is a strong protective factor in this context.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'recommender' && (
            <motion.div
              key="recommender"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h2 className="text-2xl font-bold mb-2">Compatibility Tool</h2>
                  <p className="text-sm text-gray-500 mb-6">Input a potential candidate's profile to see how well you align based on research data.</p>
                  {renderProfileForm(candidate, setCandidate, "Candidate Profile")}
                </div>
              </div>

              <div className="space-y-6">
                <div className={cn(
                  "p-8 rounded-3xl shadow-xl border transition-all",
                  getInterpretation(compatibility).bg,
                  "border-gray-100"
                )}>
                  <div className="text-center space-y-6">
                    <div className="inline-block p-4 bg-white rounded-2xl shadow-sm mb-2">
                      <Heart className={cn("w-12 h-12", getInterpretation(compatibility).color)} fill="currentColor" />
                    </div>
                    <div>
                      <h3 className={cn("text-4xl font-black", getInterpretation(compatibility).color)}>
                        {compatibility}%
                      </h3>
                      <p className={cn("font-bold uppercase tracking-widest text-xs mt-1", getInterpretation(compatibility).color)}>
                        {getInterpretation(compatibility).category}
                      </p>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${compatibility}%` }}
                        className={cn(
                          "h-full rounded-full",
                          compatibility > 70 ? "bg-green-500" : compatibility > 50 ? "bg-yellow-500" : "bg-red-500"
                        )}
                      />
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed italic">
                      "This score is a statistical proxy based on observable socio-demographic and cultural factors. It should inform, not replace, family discussion."
                    </p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold mb-4">Alignment Breakdown</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500">Clan Alignment</span>
                      <span className={cn("font-bold", profile.clanType === candidate.clanType ? "text-green-600" : "text-orange-600")}>
                        {profile.clanType === candidate.clanType ? "Same Clan (+8.4%)" : "Different Clan (-7.2%)"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500">Autonomy Match</span>
                      <span className={cn("font-bold", Math.abs(profile.autonomy - candidate.autonomy) <= 1 ? "text-green-600" : "text-red-600")}>
                        {Math.abs(profile.autonomy - candidate.autonomy) <= 1 ? "Strong Alignment" : "Mismatch"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500">Education Gap</span>
                      <span className={cn("font-bold", Math.abs(profile.educationLevel - candidate.educationLevel) <= 1 ? "text-green-600" : "text-orange-600")}>
                        {Math.abs(profile.educationLevel - candidate.educationLevel) <= 1 ? "Small Gap" : "Significant Gap"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'insights' && ( activeTab === 'insights' && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  Research Insights: Feature Importance
                </h2>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={featureImportanceData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                      <XAxis type="number" domain={[0, 20]} hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={120} 
                        tick={{ fontSize: 12, fontWeight: 500 }}
                      />
                      <Tooltip 
                        cursor={{ fill: '#f9fafb' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                        {featureImportanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-6 flex flex-wrap gap-4 justify-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-xs font-medium text-gray-600">Cultural Factors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs font-medium text-gray-600">Demographic Factors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <span className="text-xs font-medium text-gray-600">Economic Factors</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-lg mb-2">90% Accuracy</h3>
                  <p className="text-sm text-gray-500">The Gradient Boosting model achieved exceptional performance on the Hargeisa dataset.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-lg mb-2">Cultural Dominance</h3>
                  <p className="text-sm text-gray-500">Cultural factors collectively account for over 53% of the model's predictive power.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-bold text-lg mb-2">Localized Data</h3>
                  <p className="text-sm text-gray-500">The study confirms that divorce determinants are culturally specific, not universal.</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-between items-center z-50">
        {[
          { id: 'profile', icon: UserCircle, label: 'Profile' },
          { id: 'predictor', icon: ShieldAlert, label: 'Predict' },
          { id: 'recommender', icon: Users, label: 'Match' },
          { id: 'insights', icon: BarChart3, label: 'Stats' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-lg transition-all",
              activeTab === tab.id ? "text-blue-600" : "text-gray-400"
            )}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
