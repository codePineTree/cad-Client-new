import React, { useEffect, useState } from "react";
import TestTable from "./components/TestTable";
import CadViewer from "./components/CadViewer";

function App() {
  const [accessToken, setAccessToken] = useState("");
  const [urn, setUrn] = useState(process.env.REACT_APP_FORGE_URN || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔹 Spring Boot 서버에서 Forge Access Token 가져오기
  const fetchAccessToken = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/forge/token");
      if (!response.ok) {
        throw new Error(`HTTP 오류 발생: ${response.status}`);
      }
      const data = await response.json();

      if (data.access_token) {
        setAccessToken(data.access_token);
        console.log("✅ Access Token:", data.access_token);
      } else {
        throw new Error("access_token이 응답에 없습니다.");
      }

      // ✅ URN이 없는 경우 공식 샘플 URN 기본값 설정
      if (!urn) {
        setUrn(
          "dXJuOmFkc2sub2JqZWN0czpvcy5vYmplY3Q6c2FtcGxlYnVja2V0L1NhbXBsZUhvdXNlLnJ2dA"
        );
      }
    } catch (err) {
      console.error("❌ 토큰 가져오기 실패:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessToken();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Test Table 화면</h1>
      <TestTable />

      <h1 style={{ marginTop: "40px" }}>Forge CAD Viewer</h1>

      {loading ? (
        <p>🔄 Viewer 로딩 중...</p>
      ) : error ? (
        <p style={{ color: "red" }}>❌ 오류 발생: {error}</p>
      ) : accessToken && urn ? (
        <CadViewer urn={urn} accessToken={accessToken} />
      ) : (
        <p>⚠️ Viewer 로딩 실패. 토큰 또는 URN 확인 필요.</p>
      )}
    </div>
  );
}

export default App;
