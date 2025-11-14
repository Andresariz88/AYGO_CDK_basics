# AWS CDK Hello World - Workshop

## 🎯 Objetivo

Este taller tiene como objetivo familiarizarse con **AWS CDK (Cloud Development Kit)**, una herramienta de *Infrastructure as Code (IaC)* que permite definir y desplegar infraestructura de AWS usando lenguajes de programación comunes como TypeScript o Python.

---

## 🧩 1. Instalación de herramientas

Para este ejercicio se requiere tener instaladas las siguientes herramientas:

```bash
node -v
# v24.11.1

aws --version
# aws-cli/2.31.34 Python/3.13.9 Windows/11 exe/AMD64

cdk --version
# 2.1031.2 (build 779352d)
```

Si alguna no está instalada, seguir las guías oficiales:

* [Instalación Node.js](https://nodejs.org/en/download/)
* [Instalación AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
* [Instalación AWS CDK](https://docs.aws.amazon.com/cdk/v2/guide/getting_started.html)

---

## ⚙️ 2. Inicialización del proyecto CDK

```bash
mkdir cdk-hello-world
cd cdk-hello-world
cdk init app --language typescript
```

Esto crea la estructura base del proyecto con soporte para TypeScript.

---

## 🔧 3. Configuración del entorno (Bootstrap)

Antes de poder desplegar cualquier stack, es necesario *bootstrappear* el entorno de AWS, es decir, crear los recursos base que CDK usa internamente (buckets, roles, etc.).

Sin embargo, en el entorno de laboratorio, **no se tienen permisos para crear roles IAM**.

Por lo tanto, se aplicó la siguiente solución:

1. Se modificó el archivo `bootstrap-template.yaml` para **eliminar la creación de roles**.
2. Luego se ejecutó el bootstrap de esta forma:

   ```bash
   cdk bootstrap --template bootstrap-template.yaml
   ```


---

## 🧠 4. Implementación de la Lambda y API Gateway

### 4.1. Lambda Function

Se creó la carpeta `lambda/` con el archivo `hello.js`:

```js
exports.handler = async function(event) {
  console.log("request:", JSON.stringify(event, undefined, 2));
  return {
    statusCode: 200,
    headers: { "Content-Type": "text/plain" },
    body: `Hello from Lambda! You sent: ${JSON.stringify(event)}`
  };
};
```

### 4.2. Stack principal (`lib/cdk-hello-world-stack.ts`)

Debido a las restricciones del entorno, se debía usar un **rol IAM existente** (`LabRole`) tanto para desplegar como para ejecutar la Lambda.

El archivo final quedó así:

```ts
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';

export class CdkHelloWorldStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const labRole = iam.Role.fromRoleArn(this, 'ImportedLabRole', 'arn:aws:iam::787156774370:role/LabRole', {
      mutable: false
    });

    const helloLambda = new lambda.Function(this, 'HelloHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset('lambda'),
      handler: 'hello.handler',
      role: labRole
    });

    const api = new apigateway.LambdaRestApi(this, 'HelloApi', {
      handler: helloLambda,
      proxy: false
    });

    const hello = api.root.addResource('hello');
    hello.addMethod('GET');
  }
}
```

---

## 🚀 5. Despliegue

Para desplegar el stack en AWS:

```bash
npm run build
cdk deploy -r arn:aws:iam::787156774370:role/LabRole
```

Durante el despliegue, CDK usa el rol `LabRole` en lugar de intentar crear nuevos roles IAM.

📸 *Evidencia del despliegue:*

![CDK Deploy Success](./images/deploy-success.png)

---

## 🌐 6. Resultado final

Al finalizar el despliegue, la consola muestra un endpoint de **API Gateway**, por ejemplo:

```
Outputs:
CdkHelloWorldStack.HelloApiEndpoint = https://nugvtbsrr5.execute-api.us-east-1.amazonaws.com/prod/
```

Al ingresar en el navegador o con `curl`:

```bash
curl https://nugvtbsrr5.execute-api.us-east-1.amazonaws.com/prod/hello
```

Se obtiene:

```json
Hello, CDK World!
```

📸 *Evidencia de la respuesta:*

![Lambda output](./images/lambda-output.png)

---

## 🧾 7. Resumen de ajustes realizados

| Paso | Descripción                                                                              |
| ---- | ---------------------------------------------------------------------------------------- |
| 1    | Se instalaron Node.js, AWS CLI y AWS CDK.                                                |
| 2    | Se inicializó un proyecto TypeScript con `cdk init`.                                     |
| 3    | Se modificó el `bootstrap-template.yaml` para eliminar roles y ejecutar `cdk bootstrap`. |
| 4    | Se configuró la Lambda con un rol existente (`LabRole`).                                 |
| 5    | Se desplegó el stack usando el flag `-r` para forzar el uso del rol `LabRole`.           |

---

## 🧩 8. Conclusiones

* AWS CDK permite definir infraestructura de forma declarativa pero usando un lenguaje real (TypeScript en este caso).
* En entornos restringidos, puede ser necesario **importar roles existentes** en lugar de dejar que CDK los cree.
* El comando `cdk bootstrap` es esencial para preparar la cuenta antes de desplegar stacks.
* La integración Lambda + API Gateway permite crear APIs completas sin necesidad de servidores.

