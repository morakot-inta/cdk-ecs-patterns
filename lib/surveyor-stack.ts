import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

const PREFIX = 'surveyor';

export class SurveyorStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const vpc = new cdk.aws_ec2.Vpc(this, 'SurveyorVpc', {
      maxAzs: 2, // Default is all AZs in the region
      natGateways: 1, // Use a single NAT Gateway for cost efficiency
      vpcName: `${PREFIX}-vpc`,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: 'PublicSubnet',
          subnetType: cdk.aws_ec2.SubnetType.PUBLIC,
        },
        {
          cidrMask: 24,
          name: 'PrivateSubnet',
          subnetType: cdk.aws_ec2.SubnetType.PRIVATE_WITH_EGRESS,
        },
      ]
    });

    const cluster = new cdk.aws_ecs.Cluster(this, 'SurveyorCluster', {
      vpc: vpc,
      clusterName: `${PREFIX}-cluster`,
      containerInsights: true, // Enable container insights for monitoring
    });

    const loadBalancedFargateService = new cdk.aws_ecs_patterns.ApplicationLoadBalancedFargateService(this, 'SurveyorService', {
      cluster: cluster,
      cpu: 512, // CPU units for the task
      memoryLimitMiB: 2048, // Memory limit for the task
      desiredCount: 2, // Number of tasks to run
      enableExecuteCommand: true, // Enable ECS Exec for debugging
      taskImageOptions: {
        image: cdk.aws_ecs.ContainerImage.fromRegistry('nginx:latest'), // Replace with your application image
        containerPort: 80, // Port on which the container listens
      },
      publicLoadBalancer: true, // Set to false if you want an internal load balancer
      loadBalancerName: `${PREFIX}-load-balancer`,
      serviceName: `${PREFIX}-service`,
    });

  }
}
