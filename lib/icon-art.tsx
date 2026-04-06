import type { ReactElement } from "react";

export function AppIconArt(): ReactElement {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(180deg, #faf4e9 0%, #efe3cb 100%)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "78%",
          height: "78%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "26%",
          background:
            "linear-gradient(180deg, #fffdf8 0%, #f6eddc 100%)",
          border: "18px solid #d4b15f",
          boxShadow:
            "inset 0 0 0 8px rgba(69, 177, 169, 0.18), 0 20px 45px rgba(88, 64, 30, 0.12)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "11%",
            borderRadius: "20%",
            border: "10px solid rgba(69, 177, 169, 0.9)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: "25% 18%",
            display: "flex",
            gap: "7%",
            alignItems: "stretch",
          }}
        >
          <div
            style={{
              flex: 1,
              border: "11px solid #8b6a38",
              borderRadius: "32px 14px 14px 32px",
              background: "#fffdf8",
            }}
          />
          <div
            style={{
              flex: 1,
              border: "11px solid #8b6a38",
              borderRadius: "14px 32px 32px 14px",
              background: "#fffdf8",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            width: "5.8%",
            height: "48%",
            borderRadius: 999,
            background: "#45b1a9",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "12%",
            width: "22%",
            height: "5.5%",
            borderRadius: 999,
            background: "#d4b15f",
            opacity: 0.95,
          }}
        />
      </div>
    </div>
  );
}
