import React, { useEffect, useRef, useState } from "react";

const CadViewer = ({ urn }) => {
  const viewerDiv = useRef(null);
  const [token, setToken] = useState(null);

  // 🔹 Spring Boot API에서 토큰 가져오기
  useEffect(() => {
    async function fetchToken() {
      try {
        const res = await fetch("http://localhost:8080/api/forge/token");
        if (!res.ok) throw new Error("토큰 API 응답 실패");
        const data = await res.json();
        setToken(data.access_token);
        console.log("✅ Forge AccessToken:", data.access_token);
      } catch (err) {
        console.error("❌ 토큰 가져오기 실패:", err);
      }
    }

    fetchToken();
  }, []);

  // 🔹 Viewer 초기화
  useEffect(() => {
    if (!urn || !token) return;

    const initViewer = () => {
      if (!window.Autodesk) {
        console.error("❌ Autodesk Viewer JS가 로드되지 않았습니다.");
        return;
      }

      const documentId = "urn:" + urn;
      console.log("📌 사용 URN:", documentId); // 🔹 여기서 URN 확인
      console.log("📌 사용 Access Token:", token); // 🔹 여기서 토큰 확인

      const options = {
        env: "AutodeskProduction",
        getAccessToken: (onTokenReady) => {
          onTokenReady(token, 3600);
        },
      };

      window.Autodesk.Viewing.Initializer(options, () => {
        const viewer = new window.Autodesk.Viewing.GuiViewer3D(viewerDiv.current);
        viewer.start();

        window.Autodesk.Viewing.Document.load(
          documentId,
          (doc) => {
            const defaultModel = doc.getRoot().getDefaultGeometry();
            viewer.loadDocumentNode(doc, defaultModel);
            console.log("📦 모델 로드 성공");
          },
          (errCode, errMsg) => {
            console.error("❌ 모델 로드 실패:", errCode, errMsg);
          }
        );

        // ✅ 이벤트 로그
        viewer.addEventListener(
          window.Autodesk.Viewing.GEOMETRY_LOADED_EVENT,
          () => console.log("✅ Geometry 로드 완료")
        );
      });
    };

    // 🔹 JS & CSS 로드 확인
    if (window.Autodesk) {
      initViewer();
    } else {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href =
        "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.65/style.min.css";
      document.head.appendChild(link);

      const script = document.createElement("script");
      script.src =
        "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.65/viewer3D.min.js";
      script.onload = initViewer;
      script.onerror = () => console.error("❌ Viewer JS 로드 실패");
      document.body.appendChild(script);
    }
  }, [urn, token]);

  return (
    <div
      ref={viewerDiv}
      style={{ width: "100%", height: "600px", border: "1px solid #ccc" }}
    />
  );
};

export default CadViewer;
