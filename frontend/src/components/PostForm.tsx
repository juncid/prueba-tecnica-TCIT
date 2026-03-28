import { useDispatch } from "react-redux";
import { Form, Input, Button } from "antd";
import { addPost } from "../store/postsSlice";
import type { AppDispatch } from "../store";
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
    <Form
      form={form}
      layout="inline"
      onFinish={handleFinish}
      onValuesChange={handleValuesChange}
    >
      <Form.Item
        name="name"
        rules={rulesForm.name}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="Nombre" style={{ minWidth: 150 }} />
      </Form.Item>
      <Form.Item
        name="description"
        rules={rulesForm.description}
        style={{ marginBottom: 0 }}
      >
        <Input placeholder="Descripción" style={{ minWidth: 200 }} />
      </Form.Item>
      <Form.Item style={{ marginBottom: 0 }}>
        <Button type="primary" htmlType="submit" disabled={isButtonDisabled}>
          Crear
        </Button>
      </Form.Item>
    </Form>
  );
};

export default PostForm;
