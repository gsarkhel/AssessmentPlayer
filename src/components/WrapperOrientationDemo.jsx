import React, { useState, useEffect } from 'react';
import { useWrapperManager } from '../utils/wrapperManager';
import './WrapperOrientationDemo.css';

// Demo component to showcase wrapper orientation handling
const WrapperOrientationDemo = () => {
  const wrapperState = useWrapperManager();
  const [isVisible, setIsVisible] = useState(false);
  const [customScale, setCustomScale] = useState(1);
  const [scalingEnabled, setScalingEnabled] = useState(true);

  useEffect(() => {
    // Show demo after 2 seconds
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="wrapper-orientation-demo" style={{display:'none'}}>
      <div className="demo-header">
        <h3>Wrapper Orientation & Resize Demo</h3>
        <button onClick={() => setIsVisible(false)}>Close</button>
      </div>
      
      <div className="demo-content">
                 <div className="info-grid">
           <div className="info-item">
             <label>Current Breakpoint:</label>
             <span className="value">{wrapperState.breakpoint}</span>
           </div>
           
           <div className="info-item">
             <label>Orientation:</label>
             <span className="value">{wrapperState.orientation}</span>
           </div>
           
           <div className="info-item">
             <label>Screen Width:</label>
             <span className="value">{wrapperState.screenSize.width}px</span>
           </div>
           
           <div className="info-item">
             <label>Screen Height:</label>
             <span className="value">{wrapperState.screenSize.height}px</span>
           </div>
           
           <div className="info-item">
             <label>Scale Factor:</label>
             <span className="value">{(wrapperState.config.scale || 1).toFixed(2)}x</span>
           </div>
           
           <div className="info-item">
             <label>Transform Origin:</label>
             <span className="value">{wrapperState.config.transformOrigin || 'center center'}</span>
           </div>
           
                       <div className="info-item">
              <label>Scaling Status:</label>
              <span className="value">
                {wrapperState.screenSize.width <= 800 ? 'Responsive Mode (≤800px)' : 'Scaling Mode (>800px)'}
              </span>
            </div>
            
            <div className="info-item">
              <label>800px Threshold:</label>
              <span className="value">
                {wrapperState.screenSize.width <= 800 ? 'Active' : 'Inactive'}
              </span>
            </div>
         </div>
        
        <div className="config-display">
          <h4>Current Wrapper Configuration:</h4>
          <pre>{JSON.stringify(wrapperState.config, null, 2)}</pre>
        </div>
        
                 <div className="scaling-controls">
           <h4>Scaling Controls:</h4>
           <div className="control-group">
             <label>
               <input
                 type="checkbox"
                 checked={scalingEnabled}
                 onChange={(e) => {
                   setScalingEnabled(e.target.checked);
                   if (window.wrapperManager) {
                     window.wrapperManager.setScalingEnabled(e.target.checked);
                   }
                 }}
               />
               Enable Scaling
             </label>
           </div>
           <div className="control-group">
             <label>Custom Scale: {customScale.toFixed(2)}x</label>
             <input
               type="range"
               min="0.1"
               max="2.0"
               step="0.05"
               value={customScale}
               onChange={(e) => {
                 const newScale = parseFloat(e.target.value);
                 setCustomScale(newScale);
                 if (window.wrapperManager) {
                   window.wrapperManager.setCustomScale(newScale);
                 }
               }}
             />
             <button
               onClick={() => {
                 setCustomScale(1);
                 if (window.wrapperManager) {
                   window.wrapperManager.resetScaling();
                 }
               }}
             >
               Reset
             </button>
           </div>
         </div>
         
         <div className="instructions">
           <h4>Instructions:</h4>
           <ul>
             <li>Resize your browser window to see breakpoint changes</li>
             <li>Rotate your device to see orientation changes</li>
             <li>Watch the wrapper dimensions update automatically</li>
             <li>Check the console for orientation change logs</li>
             <li>Use scaling controls to adjust wrapper scale</li>
             <li><strong>800px Threshold:</strong> Scaling works above 800px, responsive behavior below 800px</li>
           </ul>
         </div>
      </div>
    </div>
  );
};

export default WrapperOrientationDemo;
