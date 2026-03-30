import { useDispatch, useSelector } from "react-redux";
import { Form, Input, Button, Alert, Row, Col } from "antd";
import { addPost } from "../store/postsSlice";
import type { AppDispatch, RootState } from "../store";
import { useState } from "react";

interface PostFormValues {
  name: string;
  description: string;
}

const rulesForm = {
  name: [{ required: true, whitespace: true, message: "El nombre no puede estar vacío" }],
  description: [{ required: true, whitespace: true, message: "La descripción no puede estar vacía" }],
};

const PostForm = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.posts);
  const isOffline = loading === 'failed';
  const [form] = Form.useForm<PostFormValues>();
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);

  const handleFinish = async (values: PostFormValues) => {
    await dispatch(
      addPost({
        name: values.name.trim(),
        description: values.description.trim(),
      })
    );
    form.resetFields();
    setIsButtonDisabled(true);
  };

  const handleValuesChange = async () => {
    const errors = await form.validateFields({ validateOnly: true }).catch(() => null);
    const name = form.getFieldValue("name");
    const description = form.getFieldValue("description");

    const hasErrors = errors !== null || !name?.trim() || !description?.trim();
    setIsButtonDisabled(hasErrors);
  };

  return (
    <>
      {isOffline && (
        <Alert
          type="warning"
          message="Sin conexión al servidor. No es posible crear posts en este momento."
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Form.Item name="name" rules={rulesForm.name} style={{ marginBottom: 0 }}>
              <Input placeholder="Nombre" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="description" rules={rulesForm.description} style={{ marginBottom: 0 }}>
              <Input placeholder="Descripción" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" disabled={isButtonDisabled || isOffline} block>
                Crear
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </>
  );
};

export default PostForm;
