import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  Play, Pause, SkipForward, Camera, Upload, CheckCircle2,
  Loader2, Timer, MessageCircle, Save, ChevronLeft, PartyPopper
} from 'lucide-react';
import api from '../api/axios';

export default function CookingAssistant() {
  const { recipeTitle } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const recipe = location.state?.recipe;

  const [sessionId, setSessionId] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerDismissed, setTimerDismissed] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [steps, setSteps] = useState([]);
  const fileInputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!recipe) {
      navigate('/recipes');
      return;
    }
    startSession();
  }, []);

  const startSession = async () => {
    try {
      const res = await api.post('/api/cooking/start', {
        recipeTitle: recipe.title,
        steps: recipe.steps,
      });
      setSessionId(res.data.sessionId);
      setSteps(recipe.steps.map((s, i) => ({
        description: s,
        timerSeconds: res.data.currentStep?.timerSeconds || 180,
        completed: false,
      })));
      setTimer(res.data.currentStep?.timerSeconds || 180);
      setTimerRunning(true);
    } catch (err) {
      console.error(err);
    }
  };

  // Timer logic
  useEffect(() => {
    if (timerRunning && timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((t) => {
          if (t <= 1) {
            setTimerRunning(false);
            clearInterval(timerRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerRunning]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => {
    if (timer === 0) return;
    setTimerRunning(!timerRunning);
  };

  const dismissTimer = () => {
    setTimerDismissed(true);
    setTimerRunning(false);
    clearInterval(timerRef.current);
  };

  const handlePhotoCheck = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      setFeedbackLoading(true);
      setFeedback(null);
      try {
        const res = await api.post('/api/cooking/check-progress', {
          sessionId,
          stepIndex: currentStep,
          base64Image: ev.target.result,
        });
        setFeedback(res.data.feedback);
      } catch (err) {
        setFeedback('Could not analyze the photo. Keep going, you\'re doing great! 💪');
      } finally {
        setFeedbackLoading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const goToNextStep = async () => {
    try {
      const res = await api.post('/api/cooking/next-step', {
        sessionId,
        stepIndex: currentStep,
      });

      if (res.data.completed) {
        setCompleted(true);
      } else {
        const nextIdx = currentStep + 1;
        setCurrentStep(nextIdx);
        setTimer(res.data.currentStep?.timerSeconds || 180);
        setTimerRunning(true);
        setTimerDismissed(false);
        setFeedback(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSession = async () => {
    setSaving(true);
    try {
      await api.post('/api/saves', {
        title: `Cooking: ${recipe.title}`,
        type: 'cooking',
        content: JSON.stringify({ recipe, completedAt: new Date() }),
      });
      navigate('/saves');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!recipe) return null;

  const progress = ((currentStep + (completed ? 1 : 0)) / recipe.steps.length) * 100;
  const canProceed = timer === 0 || timerDismissed;

  if (completed) {
    return (
      <div className="page-container">
        <div className="max-w-lg mx-auto text-center py-16 animate-scale-in">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <PartyPopper className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bon Appétit! 🎉</h1>
          <p className="text-gray-500 text-lg mb-2">You've completed</p>
          <p className="text-xl font-bold text-primary-600 mb-8">{recipe.title}</p>
          <div className="flex items-center justify-center gap-3">
            <button onClick={handleSaveSession} disabled={saving} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Session'}
            </button>
            <button onClick={() => navigate('/recipes')} className="btn-secondary">
              More Recipes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-2xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => navigate('/recipes')}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to recipes
        </button>

        {/* Header */}
        <h1 className="text-2xl font-bold text-gray-900 mb-1">🍳 {decodeURIComponent(recipeTitle)}</h1>

        {/* Progress bar */}
        <div className="mt-4 mb-6">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
            <span>Step {currentStep + 1} of {recipe.steps.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Current step card */}
        <div className="card p-6 mb-6 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
              {currentStep + 1}
            </span>
            <span className="text-sm text-gray-400">Current Step</span>
          </div>
          <p className="text-lg text-gray-800 leading-relaxed">
            {recipe.steps[currentStep]}
          </p>

          {/* Timer */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <div className={`text-center ${timer === 0 ? 'text-green-600' : 'text-gray-800'}`}>
              <div className="flex items-center gap-2 mb-1">
                <Timer className="w-5 h-5" />
                <span className="text-3xl font-mono font-bold">{formatTime(timer)}</span>
              </div>
              {timer === 0 && <p className="text-sm text-green-600 font-medium">⏰ Timer complete!</p>}
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-3">
            <button
              onClick={toggleTimer}
              className="btn-secondary flex items-center gap-2 text-sm py-2 px-4"
              disabled={timer === 0}
            >
              {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {timerRunning ? 'Pause' : 'Resume'}
            </button>
            {timer > 0 && !timerDismissed && (
              <button onClick={dismissTimer} className="btn-secondary text-sm py-2 px-4">
                Skip Timer
              </button>
            )}
          </div>
        </div>

        {/* AI Photo Check */}
        <div className="card p-6 mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary-500" />
            AI Progress Check
          </h3>
          <p className="text-sm text-gray-500 mb-3">Upload a photo of your cooking for instant AI feedback</p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoCheck}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={feedbackLoading}
            className="btn-secondary flex items-center gap-2 w-full justify-center"
          >
            {feedbackLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Photo for AI Check
              </>
            )}
          </button>

          {feedback && (
            <div className="mt-4 p-4 bg-primary-50 border border-primary-100 rounded-xl animate-scale-in">
              <div className="flex items-start gap-2">
                <MessageCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-primary-800">{feedback}</p>
              </div>
            </div>
          )}
        </div>

        {/* Next step button */}
        <button
          onClick={goToNextStep}
          disabled={!canProceed}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-lg"
        >
          {currentStep === recipe.steps.length - 1 ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              Finish Cooking
            </>
          ) : (
            <>
              <SkipForward className="w-5 h-5" />
              Next Step
            </>
          )}
        </button>
        {!canProceed && (
          <p className="text-center text-xs text-gray-400 mt-2">
            Wait for timer to finish or skip it to proceed
          </p>
        )}
      </div>
    </div>
  );
}
