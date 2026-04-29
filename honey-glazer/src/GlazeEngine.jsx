import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { motion, AnimatePresence } from 'framer-motion';

const GLAZE_DICTIONARY = {
  smile: ["IMMACULATE JAWLINE", "AURA +9999", 
    "You have a pretty smile", "You ate!", "Main character enegry", "Makin me blush", "UwU"],
  shock: ["YOU'RE ENOUGH", "BEAUTIFUL MOUTH", 
    "LOVELY MOUTH", "Nice teef ya got", "Eyes pretty as your soul", "OwO"],
  idle: ["Cheugy", "You the birthday", 
    "Skidbdi toilet", "Sexy", "Handsome AF","BDE", "Honey Glaze all over you king" ]
}

const HATER_DICTIONARY = {
  smile: ["UGLY AH SMILE", "EWW, JUST STOP", "Blobfish lookin ahh", "Ewww! Don't get your ugly on me", 
    "Your mom should've swallowed you", "Why yo teeth so yellow" ],
  shock: ["CLOSE YOUR MOUTH", "BREATH STINKS",
     "UGH, AS IF", "KYS, NOW!","Big Yikes", "FUCKING VIRGIN", "DOGWATER" ],
  idle: ["Lame ah looking self", "Mid", "Your face makes me want to puke",
    "Unc lookin ahh", "CHOPPED", "COOKED", "OLD ASF", ]
}
 
const getRandomPhrase = (expression, isHater) => {
  const dict = isHater ? HATER_DICTIONARY : GLAZE_DICTIONARY;
  const phrases = dict[expression];
  return phrases[Math.floor(Math.random() * phrases.length)];
}

export default function GlazeEngine({ userName }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const landmarkerRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  
  const [glazeText, setGlazeText] = useState('');
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [debugScore, setDebugScore] = useState(0);

  const [isHaterMode, setIsHaterMode] = useState(false);
  const [isCuteMode, setIsCuteMode] = useState(false);
  const textCooldownRef = useRef(0)
  const lastExpressionRef = useRef('idle');

  useEffect(() => {
    let stream = null;
    // ... (rest of initializeAI and startCamera remains same)
    const initializeAI = async () => {
      try {
        console.log("1. Downloading WebAssembly files...");
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        console.log("2. Loading Face Landmarker Model...");
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });

        console.log("3. AI Model Loaded Successfully!");
        setIsModelLoaded(true);
        startCamera();
      } catch (error) {
        console.error("Failed to initialize AI:", error);
      }
    };

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            predictWebcam();
          };
        }
      } catch (err) {
        console.error("Camera access denied or unavailable.", err);
      }
    };

    const drawFilters = (landmarks) => {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      
      if (!isCuteMode || !landmarks || landmarks.length === 0) return;

      const face = landmarks[0];
      const width = canvasRef.current.width;
      const height = canvasRef.current.height;

      const leftCheek = face[234];
      const rightCheek = face[454];

      ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
      ctx.beginPath();
      ctx.ellipse(leftCheek.x * width, leftCheek.y * height, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(rightCheek.x * width, rightCheek.y * height, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      const leftEye = face[33];
      const rightEye = face[263];

      const drawHeart = (x, y, size) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-size / 2, -size / 2, -size, size / 3, 0, size);
        ctx.bezierCurveTo(size, size / 3, size / 2, -size / 2, 0, 0);
        ctx.fillStyle = '#FF69B4';
        ctx.fill();
        ctx.restore();
      };

      drawHeart(leftEye.x * width - 40, leftEye.y * height - 40, 20);
      drawHeart(rightEye.x * width + 40, rightEye.y * height - 40, 20);
    };

    const predictWebcam = () => {
      if (!videoRef.current || !landmarkerRef.current || videoRef.current.readyState < 2) {
        requestRef.current = requestAnimationFrame(predictWebcam);
        return;
      }

      try {
        let startTimeMs = performance.now();

        if (videoRef.current.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = videoRef.current.currentTime;
          
          const results = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

          if (canvasRef.current) {
             canvasRef.current.width = videoRef.current.videoWidth;
             canvasRef.current.height = videoRef.current.videoHeight;
             drawFilters(results.faceLandmarks);
          }

          if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
            const blendshapes = results.faceBlendshapes[0].categories;
            
            const smileLeft = blendshapes.find(shape => shape.categoryName === 'mouthSmileLeft')?.score || 0;
            const smileRight = blendshapes.find(shape => shape.categoryName === 'mouthSmileRight')?.score || 0;
            const jawOpen = blendshapes.find(shape => shape.categoryName === 'jawOpen')?.score || 0;

            const maxSmile = Math.max(smileLeft, smileRight);
            setDebugScore(`Smile: ${maxSmile.toFixed(2)} | Jaw: ${jawOpen.toFixed(2)}`);

            let currentExpression = 'idle';
            if (maxSmile > 0.15) {
              currentExpression = 'smile';
            } else if (jawOpen > 0.15) {
              currentExpression = 'shock';
            }

            const haterToggle = document.getElementById('hater-toggle');
            const isHater = haterToggle ? haterToggle.checked : false;

            if (currentExpression !== lastExpressionRef.current) {
              setGlazeText(() => getRandomPhrase(currentExpression, isHater));
              lastExpressionRef.current = currentExpression;
              textCooldownRef.current = Date.now(); 
            } 
            else if (Date.now() - textCooldownRef.current > 700) {
              setGlazeText(() => getRandomPhrase(currentExpression, isHater));
              textCooldownRef.current = Date.now();
            }
            
          } else {
            setGlazeText("");
            setDebugScore("No face detected");
          }
        }
      } catch (error) {
        console.error("AI Loop Crashed:", error);
      }
      
      requestRef.current = requestAnimationFrame(predictWebcam);
    };

    initializeAI();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isCuteMode]);

  const backgroundSrc = isHaterMode ? '/elmo.gif' : '/shower_glaze.gif';

  return (
    <motion.div 
      animate={{ backgroundImage: `url(${backgroundSrc})` }}
      transition={{ duration: 1 }}
      style={{ 
        textAlign: 'center', 
        minHeight: '100vh',
        width: '100vw',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: '40px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Jerry 1 (Left) */}
      <motion.div
        animate={{ 
          y: [0, -40, 0],
          rotate: [-15, 15, -15],
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
        style={{
          position: 'absolute',
          left: '5%',
          top: '30%',
          width: '150px',
          height: '150px',
          backgroundImage: 'url(/jerry1.jpeg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '50%',
          border: '5px solid var(--honey-gold)',
          boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
          zIndex: 10
        }}
      />

      {/* Jerry 2 (Right) */}
      <motion.div
        animate={{ 
          y: [0, 40, 0],
          rotate: [15, -15, 15],
        }}
        transition={{ 
          duration: 3.5, 
          repeat: Infinity, 
          ease: "easeInOut",
          delay: 0.5
        }}
        style={{
          position: 'absolute',
          right: '5%',
          top: '35%',
          width: '150px',
          height: '150px',
          backgroundImage: 'url(/jerry2.jpeg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '50%',
          border: '5px solid var(--honey-gold)',
          boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
          zIndex: 10
        }}
      />

      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        padding: '20px',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        marginBottom: '20px',
        zIndex: 20
      }}>
        <h2 style={{ color: isHaterMode ? 'var(--hater-red)' : 'var(--honey-gold)', margin: '0 0 15px 0' }}>
          Glaze Engine Active for {userName}
        </h2>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 'bold', color: isHaterMode ? 'var(--hater-red)' : 'var(--text-dark)' }}>
              {isHaterMode ? "🔥 Hater Mode" : "🍯 Glaze Mode"}
            </span>
            <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <input 
                id="hater-toggle"
                type="checkbox" 
                checked={isHaterMode}
                onChange={(e) => {
                  setIsHaterMode(e.target.checked);
                  if (e.target.checked) setIsCuteMode(false);
                }}
                style={{ width: '22px', height: '22px', cursor: 'pointer' }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: 'bold', color: isCuteMode ? '#FF69B4' : 'var(--text-dark)' }}>
              {isCuteMode ? "💖 Cute Mode Active" : "🌸 Cute Mode Off"}
            </span>
            <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <input 
                type="checkbox" 
                checked={isCuteMode}
                onChange={(e) => {
                  setIsCuteMode(e.target.checked);
                  if (e.target.checked) setIsHaterMode(false);
                }}
                style={{ width: '22px', height: '22px', cursor: 'pointer' }}
              />
            </label>
          </div>
        </div>
      </div>

      {!isModelLoaded && (
        <p style={{ color: 'var(--honey-gold)', fontWeight: 'bold', backgroundColor: 'white', padding: '10px', borderRadius: '10px', zIndex: 20 }}>
          Loading AI Vision Model...
        </p>
      )}
      
      <div style={{ position: 'relative', display: 'inline-block', width: '90%', maxWidth: '1000px', zIndex: 15 }}>
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          style={{ 
            borderRadius: '24px', 
            border: `8px solid ${isHaterMode ? 'var(--hater-red)' : 'var(--honey-gold)'}`, 
            width: '100%', 
            boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.3)',
            transform: 'scaleX(-1)',
            display: isModelLoaded ? 'block' : 'none'
          }}
        />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            transform: 'scaleX(-1)',
            pointerEvents: 'none',
            zIndex: 5
          }}
        />
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          backgroundColor: 'rgba(0,0,0,0.6)',
          color: 'lime',
          padding: '8px 15px',
          borderRadius: '10px',
          fontFamily: 'monospace',
          zIndex: 20,
          fontSize: '14px'
        }}>
          AI Confidence: {debugScore}
        </div>
        
        <AnimatePresence>
          {glazeText && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -50, scale: 0.8 }}
              transition={{ type: "spring", bounce: 0.5 }}
              style={{
                position: 'absolute',
                bottom: '15%',
                left: '0',
                right: '0',
                color: 'white',
                fontSize: '3rem',
                fontWeight: '900',
                textShadow: `4px 4px 15px rgba(0,0,0,0.8), 0 0 20px ${isHaterMode ? 'var(--hater-red)' : 'var(--honey-gold)'}`,
                zIndex: 10,
                padding: '0 20px'
              }}
            >
              {glazeText}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}