declare module 'swagger-ui-react' {
  import { ComponentType } from 'react';

  interface SwaggerUIProps {
    spec?: any;
    url?: string;
    onComplete?: (swaggerApi: any) => void;
    requestInterceptor?: (request: any) => any;
    responseInterceptor?: (response: any) => any;
    onFailure?: (error: any) => void;
    docExpansion?: 'list' | 'full' | 'none';
    supportedSubmitMethods?: string[];
    queryConfigEnabled?: boolean;
    defaultModelExpandDepth?: number;
    defaultModelsExpandDepth?: number;
    displayOperationId?: boolean;
    displayRequestDuration?: boolean;
    deepLinking?: boolean;
    showMutatedRequest?: boolean;
    showCommonExtensions?: boolean;
    filter?: boolean | string;
    layout?: string;
    persistAuthorization?: boolean;
    withCredentials?: boolean;
    tryItOutEnabled?: boolean;
    requestSnippetsEnabled?: boolean;
    requestSnippets?: any;
    oauth2RedirectUrl?: string;
    preauthorizeBasic?: any;
    preauthorizeApiKey?: any;
    plugins?: any[];
    syntaxHighlight?: any;
    onBeforeLoad?: (system: any) => void;
    onAfterLoad?: (system: any) => void;
    requestSnippet?: any;
    defaultModelRendering?: 'example' | 'model';
    [key: string]: any;
  }

  const SwaggerUI: ComponentType<SwaggerUIProps>;
  export default SwaggerUI;
}
