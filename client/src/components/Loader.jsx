import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/loader.css';

const loaderMessages = [
  "100% Eggless French Pâtisserie",
  "Crafting Belgium Cocoa Delights",
  "Freshly Baked Gourmet Cakes",
  "Sweet Moments Loading"
];

const Loader = ({ onFinish }) => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % loaderMessages.length);
    }, 500);

    const progressInterval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : prev + 6));
    }, 60);

    const finishTimer = setTimeout(() => {
      setFading(true);
      setTimeout(() => {
        if (onFinish) onFinish();
      }, 500);
    }, 1800);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
      clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <motion.div
      className={`loader-overlay ${fading ? 'fade-out' : ''}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="loader-minimal-container">
        <motion.span
          className="loader-badge"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          PARIS • NEW DELHI
        </motion.span>

        <motion.h1
          className="loader-brand"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Anytime Cake <span className="script-accent-loader">Parlour</span>
        </motion.h1>

        <div className="loader-message-wrapper">
          <AnimatePresence mode="wait">
            <motion.p
              key={msgIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="loader-message"
            >
              {loaderMessages[msgIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="loader-progress-track">
          <motion.div
            className="loader-progress-fill"
            style={{ width: `${progress}%` }}
            transition={{ ease: "linear" }}
          ></motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Loader;
