import { useDispatch, useSelector } from "react-redux";
import { Input } from "antd";
import { setFilter } from "../store/postsSlice";
import type { RootState } from "../store";

const PostFilter = () => {
  const dispatch = useDispatch();
  const filter = useSelector((state: RootState) => state.posts.filter);

  return (
    <Input.Search
      placeholder="Filtrar por Nombre"
      allowClear
      value={filter}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => dispatch(setFilter(e.target.value))}
      onSearch={(value: string) => dispatch(setFilter(value))}
      enterButton="Buscar"
    />
  );
};

export default PostFilter;