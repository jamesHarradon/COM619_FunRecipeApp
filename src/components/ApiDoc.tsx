'use client';

import dynamic from 'next/dynamic';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });
import 'swagger-ui-react/swagger-ui.css';

type Props = {
  spec: Record<string, any>;
};

function ApiDoc({ spec }: Props) {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Fun Recipe App API Documentation
          </h1>
          <p className="text-gray-600">
            Interactive API documentation for the Fun Recipe App platform
          </p>
        </div>
        <SwaggerUI
          spec={spec}
          persistAuthorization={true}
          tryItOutEnabled={true}
          displayRequestDuration={true}
        />
      </div>
    </div>
  );
}

export default ApiDoc;
