import { useSelector, useDispatch } from "react-redux";
import { Table, Button, Alert, Card, Typography, Flex, Grid, Spin } from "antd";
import type { ColumnsType } from "antd/es/table";
import { removePost } from "../store/postsSlice";
import type { Post } from "../types";
import type { RootState, AppDispatch } from "../store";
import { useMemo } from "react";

const { Text, Title } = Typography;
const { useBreakpoint } = Grid;

const PostList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { items, loading, error, filter } = useSelector(
    (state: RootState) => state.posts
  );

  const filteredPosts = useMemo(() => {
    if (!filter.trim()) return items;
    const lowerFilter = filter.toLowerCase();
    return items.filter((post) =>
      post.name.toLowerCase().includes(lowerFilter)
    );
  }, [items, filter]);

  if (error) {
    return <Alert type="error" message={`Error: ${error}`} showIcon />;
  }

  if (!['idle', 'succeeded', 'failed'].includes(loading)) {
    return <Flex justify="center" style={{ padding: "2rem" }}><Spin size="large" /></Flex>;
  }

  const columns: ColumnsType<Post> = [
    {
      title: "Nombre",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Descripción",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Acción",
      key: "action",
      width: 100,
      render: (_, post) => (
        <Button
          danger
          size="small"
          onClick={() => dispatch(removePost(post.id))}
        >
          Eliminar
        </Button>
      ),
    },
  ];

  if (isMobile) {
    return (
      <Flex vertical gap="small">
        {filteredPosts.length === 0 ? (
          <Text type="secondary">No hay posts.</Text>
        ) : (
          filteredPosts.map((post) => (
            <Card
              key={post.id}
              size="small"
              extra={
                <Button danger size="small" onClick={() => dispatch(removePost(post.id))}>
                  Eliminar
                </Button>
              }
            >
              <Title level={5} style={{ margin: 0 }}>{post.name}</Title>
              <Text type="secondary">{post.description}</Text>
            </Card>
          ))
        )}
      </Flex>
    );
  }

  return (
    <Table
      dataSource={filteredPosts}
      columns={columns}
      rowKey="id"
      loading={!['idle', 'succeeded', 'failed'].includes(loading)}
      bordered
      pagination={{ pageSize: 10, showSizeChanger: false }}
    />
  );
};

export default PostList;
