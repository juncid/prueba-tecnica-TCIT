import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { ConfigProvider, App as AntApp, Typography, Space, Card } from "antd";
import { fetchPosts } from "./store/postsSlice";
import type { AppDispatch } from "./store";
import PostForm from "./components/PostForm";
import PostFilter from "./components/PostFilter";
import PostList from "./components/PostList";
import "./App.css";

const { Title } = Typography;

const cardStyle: React.CSSProperties = {
  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
};

function App() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <ConfigProvider>
      <AntApp>
        <div className="app">
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Title level={1} style={{ textAlign: "center", margin: 0 }}>
              Posts Manager
            </Title>
            <Card style={cardStyle}>
              <PostFilter />
            </Card>
            <Card style={cardStyle}>
              <PostList />
            </Card>
            <Card style={cardStyle}>
              <PostForm />
            </Card>
          </Space>
        </div>
      </AntApp>
    </ConfigProvider>
  );
}

export default App;
