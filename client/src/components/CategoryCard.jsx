import React from "react";
import { Link } from "react-router-dom";

const CategoryCard = ({ category }) => {
  return (
    <Link
      to={`/cakes?category=${category.slug}`}
      className="glass-card"
      style={{ display: "block", textDecoration: "none", overflow: "hidden" }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "75%",
          overflow: "hidden",
        }}
      >
        <img
          src={category.image}
          alt={category.name}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 0.5s ease",
          }}
          onMouseEnter={(e) => (e.target.style.transform = "scale(1.1)")}
          onMouseLeave={(e) => (e.target.style.transform = "scale(1.0)")}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(107, 66, 38, 0.85) 0%, transparent 60%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "20px",
          }}
        >
          <h3
            style={{
              color: "var(--white)",
              fontSize: "1.25rem",
              marginBottom: "4px",
            }}
          >
            {category.name}
          </h3>
          <p style={{ color: "#EFE3DD", fontSize: "0.8rem", opacity: 0.9 }}>
            {category.description}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default CategoryCard;
