import React from "react";

const GoogleTool = () => {
  return (
    <div className="tool-frame">
      <iframe
        src="https://www.google.com/search?igu=1"
        width="100%"
        height="100%"
        title="Google Search"
        frameBorder="0"
      />
    </div>
  );
};

export default GoogleTool;
