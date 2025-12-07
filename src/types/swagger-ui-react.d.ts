/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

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
