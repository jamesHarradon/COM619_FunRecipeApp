/*
 * Copyright (C) 2024 FunRecipe
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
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
