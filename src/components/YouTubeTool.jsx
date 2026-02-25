import React from "react";

const YouTubeTool = () => {
  return (
    <div className="tool-frame">
      <iframe
        width="100%"
        height="100%"
        src="https://www.youtube.com/embed?autoplay=0"
        title="YouTube Study"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

export default YouTubeTool;
