export default function AppErrorPage({ error }: { error: Error }) {
  return <div>Error: {error.message}</div>;
}
