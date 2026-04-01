import React, { useState } from "react";
import DropdownMatchingTemplate from "./DropdownMatchingTemplate";

export default function DropdownMatchingDemo() {
  const [userAnswer, setUserAnswer] = useState(null);
  const [viewAnswerClick, setViewAnswerClick] = useState(false);

  // Sample data for the dropdown matching template
  const sampleOptions = {
    choices: [
      // Images (flow diagrams)
      {
        id: 'flow_1',
        media_url: 'https://via.placeholder.com/300x200/1e3a8a/ffffff?text=BPT+→+MAP/COP+→+EAFP%0AEFP+→+EWIP+→+ELIP+→+ELPP',
        label: 'Process Flow 1',
        description: 'BPT → MAP/COP → EAFP, EFP → EWIP → ELIP → ELPP'
      },
      {
        id: 'flow_2',
        media_url: 'https://via.placeholder.com/300x200/1e3a8a/ffffff?text=PTRT/PTLT+→+TCMP/ELIT+→+ELOT%0AEFT/EWIT/EWOT+→+TIA/MAT',
        label: 'Process Flow 2',
        description: 'PTRT/PTLT → TCMP/ELIT → ELOT, EFT/EWIT/EWOT → TIA/MAT'
      },
      {
        id: 'flow_3',
        media_url: 'https://via.placeholder.com/300x200/1e3a8a/ffffff?text=FPR+4C+→+N1-N8+→+T/L+6%0AFPR+X1++→+FPR+X2-+→+FIPTS+→+FPR',
        label: 'Process Flow 3',
        description: 'FPR 4C → N1-N8 → T/L 6, FPR X1+ → FPR X2- → FIPTS → FPR'
      },
      // Dropdown options
      {
        id: 'option_1',
        value: 'production_planning',
        label: 'Production Planning Process'
      },
      {
        id: 'option_2',
        value: 'quality_control',
        label: 'Quality Control Workflow'
      },
      {
        id: 'option_3',
        value: 'resource_allocation',
        label: 'Resource Allocation System'
      },
      {
        id: 'option_4',
        value: 'inventory_management',
        label: 'Inventory Management Flow'
      },
      {
        id: 'option_5',
        value: 'maintenance_scheduling',
        label: 'Maintenance Scheduling'
      },
      {
        id: 'option_6',
        value: 'safety_protocol',
        label: 'Safety Protocol Implementation'
      }
    ]
  };

  const handleAnswer = (answer) => {
    console.log('User answer:', answer);
    setUserAnswer(answer);
  };

  const toggleViewAnswer = () => {
    setViewAnswerClick(!viewAnswerClick);
  };

  return (
    <div className="dropdown-matching-demo">
      <div className="demo-header">
        <h2>Dropdown Matching Template Demo</h2>
        <p>Match each flow diagram with the appropriate process description using the dropdown menus.</p>
        
        <div className="demo-controls">
          <button 
            onClick={toggleViewAnswer}
            className="demo-button"
          >
            {viewAnswerClick ? 'Edit Mode' : 'View Answer'}
          </button>
          
          {userAnswer && (
            <div className="answer-display">
              <h4>Current Selections:</h4>
              <pre>{JSON.stringify(userAnswer, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>

      <div className="demo-content">
        <DropdownMatchingTemplate
          options={sampleOptions}
          onAnswer={handleAnswer}
          viewAnswerClick={viewAnswerClick}
          userAnswer={userAnswer}
        />
      </div>

      <style jsx>{`
        .dropdown-matching-demo {
          padding: 20px;
          max-width: 1829px;
          margin: 0 auto;
        }
        
        .demo-header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .demo-header h2 {
          color: #1e3a8a;
          margin-bottom: 10px;
        }
        
        .demo-header p {
          color: #64748b;
          margin-bottom: 20px;
        }
        
        .demo-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
        }
        
        .demo-button {
          padding: 10px 20px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.2s ease;
        }
        
        .demo-button:hover {
          background: #2563eb;
        }
        
        .answer-display {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 15px;
          max-width: 400px;
        }
        
        .answer-display h4 {
          margin: 0 0 10px 0;
          color: #374151;
        }
        
        .answer-display pre {
          background: #ffffff;
          padding: 10px;
          border-radius: 4px;
          font-size: 12px;
          overflow-x: auto;
          margin: 0;
        }
        
        .demo-content {
          margin-top: 20px;
        }
        
       
      `}</style>
    </div>
  );
}
