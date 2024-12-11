export interface JsonProps {
  data: any;
}

export const Json = ({data}: JsonProps) => {
  return <pre>{JSON.stringify(data, null, 2)}</pre>
};
