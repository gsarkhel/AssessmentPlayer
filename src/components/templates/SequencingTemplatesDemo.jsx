import React, { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import SequencingTemplateManager from "./SequencingTemplateManager";

// Demo component to showcase all three sequencing template types
export default function SequencingTemplatesDemo() {
  const [items, setItems] = useState([
    // Text Only Template
    {
      id: "1",
      label: "First step in the process",
      value: "step1",
      type: "text-only"
    },
    {
      id: "2", 
      label: "Second step in the process",
      value: "step2",
      type: "text-only"
    },
    
    // Text with Side Image Template
    {
      id: "3",
      label: "Data analysis phase",
      value: "analysis",
      side_media_url: "chart_icon.png",
      side_media_type: "image",
      type: "text-with-side-image"
    },
    {
      id: "4",
      label: "Implementation phase", 
      value: "implementation",
      side_media_url: "code_icon.png",
      side_media_type: "image",
      type: "text-with-side-image"
    },
    
    // Image with Text Template
    {
      id: "5",
      label: "User Interface Design",
      value: "ui_design",
      media_url: "ui_mockup.jpg",
      media_type: "image",
      type: "image-with-text"
    },
    {
      id: "6",
      label: "Database Schema",
      value: "database",
      media_url: "db_diagram.jpg", 
      media_type: "image",
      type: "image-with-text"
    }
  ]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const reordered = Array.from(items);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    setItems(reordered);
  };

  const handleImageClick = (item) => {
    console.log('Image clicked:', item);
    // In a real app, this would open a popup
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>Sequencing Templates Demo</h2>
      <p>This demo showcases all three sequencing template types:</p>
      <ul>
        <li><strong>Text Only:</strong> Simple text options</li>
        <li><strong>Text with Side Image:</strong> Text with small side media</li>
        <li><strong>Image with Text:</strong> Large image with text label</li>
      </ul>
      
      <div style={{ marginTop: "20px" }}>
        <h3>Drag and drop to reorder:</h3>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="demo-droppable">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                style={{ borderRadius: 6 }}
              >
                {items.map((item, index) => (
                  <Draggable
                    key={item.id}
                    draggableId={String(item.id)}
                    index={index}
                  >
                    {(provided, snapshot) => (
                      <SequencingTemplateManager
                        item={item}
                        index={index}
                        provided={provided}
                        snapshot={snapshot}
                        viewAnswerClick={false}
                        language="en"
                        onImageClick={handleImageClick}
                      />
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
      
      <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f8f9fa", borderRadius: "5px" }}>
        <h4>Current Order:</h4>
        <ol>
          {items.map((item, index) => (
            <li key={item.id}>
              {item.label} <em>({item.type})</em>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
