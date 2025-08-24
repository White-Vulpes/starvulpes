import { useState } from "react";
import "./Logo.css"; // Move CSS here for better structure

const Logo = (props) => {
  const size = props.size || 1; // Default size if not provided
  const [loading, setLoading] = useState(props.loading || false); // Default loading state
  const handleClick = () => {
    setLoading(!loading);
  }
  return (
    <div
      style={{
        position: "relative",
        width: `${646 * size}px`,
        height: `${427 * size}px`,
        zIndex: 999
      }}
    >
      {!loading ? (
        <></>
      ) : (
        <svg
          id="bg"
          width={646 * size}
          height={427 * size}
          viewBox={`0 0 646 427`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            filter: `drop-shadow(2px 2px 10px #d4d4d4)`,
          }}
        >
          <path
            d="m578.863 100.036c41 5.5 95-48.5003 25-84.5003-70-36-266.5 64.9999-394.5 133.5003 0 0-120.9997 48.5-173.9998 3-28.599-24.552-41.5-70.0003-5-98.5003 32.5-17.5 44.8055-6.7546 70.9998 82.5003 21.615 73.65 65.34 215.876 81.923 269.679 2.214 7.185 12.184 7.523 15.015.558 50.354-123.9125 100.708-247.8249 151.062-371.7374m254.5-18.9999c-62.5-19.5-84.5 1-124.5 101.0003 0 0-88.802 218.534-126.154 297.899-2.654 5.639-10.621 5.044-12.542-.884-45.18-139.437-122.716-388.6354-145.804-379.0154 24.5-10.2082 69.5 246.5004 166 277.5004 0 0 56 20 102.5 6 0 0 64-17.5 89-76.603 0 0 18.5-57.897-39-64.397"
            stroke="#d4d4d4"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Animated SVG */}
      <svg
        width={646 * size}
        height={427 * size}
        viewBox={`0 0 646 427`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
        }}
        onClick={() => handleClick() }
      >
        <path
          className={loading ? "dash-animation" : ""}
          d="m578.863 100.036c41 5.5 95-48.5003 25-84.5003-70-36-266.5 64.9999-394.5 133.5003 0 0-120.9997 48.5-173.9998 3-28.599-24.552-41.5-70.0003-5-98.5003 32.5-17.5 44.8055-6.7546 70.9998 82.5003 21.615 73.65 65.34 215.876 81.923 269.679 2.214 7.185 12.184 7.523 15.015.558 50.354-123.9125 100.708-247.8249 151.062-371.7374m254.5-18.9999c-62.5-19.5-84.5 1-124.5 101.0003 0 0-88.802 218.534-126.154 297.899-2.654 5.639-10.621 5.044-12.542-.884-45.18-139.437-122.716-388.6354-145.804-379.0154 24.5-10.2082 69.5 246.5004 166 277.5004 0 0 56 20 102.5 6 0 0 64-17.5 89-76.603 0 0 18.5-57.897-39-64.397"
          stroke="black"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default Logo;
