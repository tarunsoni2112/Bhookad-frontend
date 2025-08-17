import React, { useEffect, useState } from 'react';
import './ClickSpark.css';

const ClickSpark = () => {
  const [sparks, setSparks] = useState([]);

  useEffect(() => {
    const handleClick = (e) => {
      const spark = {
        id: Date.now() + Math.random(),
        x: e.clientX,
        y: e.clientY,
      };

      setSparks(prev => [...prev, spark]);

      // Remove spark after animation
      setTimeout(() => {
        setSparks(prev => prev.filter(s => s.id !== spark.id));
      }, 1000);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="click-spark-container">
      {sparks.map(spark => (
        <div
          key={spark.id}
          className="spark-burst"
          style={{
            left: spark.x,
            top: spark.y,
          }}
        >
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="spark"
              style={{
                '--angle': `${i * 45}deg`,
                '--delay': `${i * 0.05}s`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default ClickSpark;
