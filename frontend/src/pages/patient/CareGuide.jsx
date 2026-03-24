import { BookOpen, AlertTriangle, Info, Shield, Droplet, Clock, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { getCareGuide } from "../../api"

const iconMap = {
  clock: Clock,
  droplet: Droplet,
  shield: Shield,
  alert: AlertTriangle,
  info: Info
}

export default function CareGuide({ user }) {
  const [careTips, setCareTips] = useState([]);
  const [treatmentStage, setTreatmentStage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCareGuide = async () => {
      if (!user?.user_id && !user?.id) {
        setLoading(false);
        return;
      }
      try {
        const res = await getCareGuide(user.user_id || user.id);
        setCareTips(res.data.tips || []);
        setTreatmentStage(res.data.treatment_stage || "");
      } catch (err) {
        console.error("Failed to fetch care guide:", err);
        // Fall back to default static tips on error
        setError("Failed to load personalized tips");
      } finally {
        setLoading(false);
      }
    };
    fetchCareGuide();
  }, [user]);

  if (!user) return null;

  // Default tips if API fails
  const defaultTips = [
    {
      icon: "clock",
      title: "22-Hour Rule",
      description: "You must wear your aligners for 22 hours every single day. Only take them out to eat, drink (anything other than water), and brush your teeth."
    },
    {
      icon: "droplet",
      title: "Cleaning Your Aligners",
      description: "Brush your aligners gently with a soft toothbrush and clear, unscented antibacterial soap. Avoid toothpaste, as it can be abrasive and cloud the plastic."
    },
    {
      icon: "shield",
      title: "Keep Them Safe",
      description: "Always keep your aligners in their case when they are not in your mouth. Never wrap them in a napkin, as they are easily thrown away."
    },
    {
      icon: "alert",
      title: "Hot Liquids Warning",
      description: "Never drink hot tea, coffee, or hot water while wearing your aligners. The heat will warp the plastic and make them unusable."
    }
  ];

  const tipsToDisplay = careTips.length > 0 ? careTips : defaultTips;

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 leading-none flex items-center gap-2">
          <BookOpen className="text-green-600" size={24} /> Aligner Care Guide
        </h1>
        <p className="text-gray-500 text-sm mt-2">
          Essential rules to ensure your treatment goes smoothly.
          {treatmentStage && <span className="ml-2 text-green-600 font-medium">Current Stage: {treatmentStage}</span>}
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-green-600 h-8 w-8" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tipsToDisplay.map((tip, idx) => {
              const IconComponent = iconMap[tip.icon] || Info;
              return (
                <GuideCard
                  key={idx}
                  icon={<IconComponent size={24} />}
                  title={tip.title}
                  description={tip.description}
                />
              );
            })}
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-md p-6 mt-6">
            <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-2"><Info size={16} /> Pro Tip</h3>
            <p className="text-sm text-blue-800 leading-relaxed">
              When switching to a new tray, do it right before going to bed. Taking ibuprofen (if approved by your doctor) 30 minutes before the switch can help minimize initial discomfort.
            </p>
          </div>
        </>
      )}
    </div>
  )
}

function GuideCard({ icon, title, description }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-6 shadow-sm hover:border-green-300 transition-colors group">
      <div className="text-green-600 mb-4 bg-green-50 w-12 h-12 rounded-full flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-colors">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </div>
  )
}
