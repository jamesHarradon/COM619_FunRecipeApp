import { getApiDocs } from '../../lib/swagger';
import ApiDoc from '../../components/ApiDoc';

export default async function ApiDocsPage() {
  const spec = await getApiDocs();
  return <ApiDoc spec={spec} />;
}
