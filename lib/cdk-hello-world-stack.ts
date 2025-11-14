import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';

export class CdkHelloWorldStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 🔹 Usa el rol existente del laboratorio
    const labRole = iam.Role.fromRoleArn(
      this,
      'ImportedLabRole',
      'arn:aws:iam::787156774370:role/LabRole',
      {
        mutable: false
      }
    );

    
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
