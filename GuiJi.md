# 1.gpt-image-1-all、gpt-4o-image-vip、gpt-image-1.5-all
# 创建  gpt-image-1

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /v1/images/generations:
    post:
      summary: 创建  gpt-image-1
      deprecated: false
      description: |-
        给定一个提示，该模型将返回一个或多个预测的完成，并且还可以返回每个位置的替代标记的概率。

        为提供的提示和参数创建完成

        官方文档：https://platform.openai.com/docs/api-reference/images/create
      tags:
        - 硅基API接口对接/绘画模型/GPT Image 系列
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
        - name: Accept
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
        - name: Authorization
          in: header
          description: ''
          required: false
          example: Bearer {{YOUR_API_KEY}}
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                prompt:
                  description: 所需图像的文本描述。最大长度为 1000 个字符。
                  type: string
                'n':
                  description: 要生成的图像数。必须介于 1 和 10 之间。
                  type: integer
                size:
                  description: >+
                    生成图像的尺寸。对于 GPT 图像模型，必须是 1024x1024 、 1536x1024 （横版）、
                    1024x1536 （竖版）或 auto （默认值）之一，对于 dall-e-2 必须是 256x256 、
                    512x512 或 1024x1024 之一，对于 dall-e-3 必须是 1024x1024 、 1792x1024
                    或 1024x1792 之一。

                  type: string
              required:
                - prompt
                - 'n'
                - size
              x-apifox-orders:
                - prompt
                - 'n'
                - size
            example:
              size: 1024x1536
              prompt: 一只可爱的小猪
              model: gpt-image-1
              'n': 1
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                  object:
                    type: string
                  created:
                    type: integer
                  choices:
                    type: array
                    items:
                      type: object
                      properties:
                        index:
                          type: integer
                        message:
                          type: object
                          properties:
                            role:
                              type: string
                            content:
                              type: string
                          required:
                            - role
                            - content
                          x-apifox-orders:
                            - role
                            - content
                        finish_reason:
                          type: string
                      x-apifox-orders:
                        - index
                        - message
                        - finish_reason
                  usage:
                    type: object
                    properties:
                      prompt_tokens:
                        type: integer
                      completion_tokens:
                        type: integer
                      total_tokens:
                        type: integer
                    required:
                      - prompt_tokens
                      - completion_tokens
                      - total_tokens
                    x-apifox-orders:
                      - prompt_tokens
                      - completion_tokens
                      - total_tokens
                required:
                  - id
                  - object
                  - created
                  - choices
                  - usage
                x-apifox-orders:
                  - id
                  - object
                  - created
                  - choices
                  - usage
              example:
                id: chatcmpl-123
                object: chat.completion
                created: 1677652288
                choices:
                  - index: 0
                    message:
                      role: assistant
                      content: |-


                        Hello there, how may I assist you today?
                    finish_reason: stop
                usage:
                  prompt_tokens: 9
                  completion_tokens: 12
                  total_tokens: 21
          headers: {}
          x-apifox-name: OK
      security: []
      x-apifox-folder: 硅基API接口对接/绘画模型/GPT Image 系列
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/8003973/apis/api-434040367-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: https://api.guijiapi.net
    description: 正式环境
security: []

```

# 创建  gpt-image-1.5

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /v1/images/generations:
    post:
      summary: 创建  gpt-image-1.5
      deprecated: false
      description: |-
        给定一个提示，该模型将返回一个或多个预测的完成，并且还可以返回每个位置的替代标记的概率。

        为提供的提示和参数创建完成

        官方文档：https://platform.openai.com/docs/api-reference/images/create
      tags:
        - 硅基API接口对接/绘画模型/GPT Image 系列
      parameters:
        - name: Content-Type
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
        - name: Accept
          in: header
          description: ''
          required: true
          example: application/json
          schema:
            type: string
        - name: Authorization
          in: header
          description: ''
          required: false
          example: Bearer {{YOUR_API_KEY}}
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                prompt:
                  description: 所需图像的文本描述。最大长度为 1000 个字符。
                  type: string
                'n':
                  description: 要生成的图像数。必须介于 1 和 10 之间。
                  type: integer
                size:
                  description: >+
                    生成图像的尺寸。对于 GPT 图像模型，必须是 1024x1024 、 1536x1024 （横版）、
                    1024x1536 （竖版）或 auto （默认值）之一，对于 dall-e-2 必须是 256x256 、
                    512x512 或 1024x1024 之一，对于 dall-e-3 必须是 1024x1024 、 1792x1024
                    或 1024x1792 之一。

                  type: string
              required:
                - prompt
                - 'n'
                - size
              x-apifox-orders:
                - prompt
                - 'n'
                - size
            example:
              size: 1024x1536
              prompt: a man walks
              model: gpt-image-1.5
              'n': 1
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                  object:
                    type: string
                  created:
                    type: integer
                  choices:
                    type: array
                    items:
                      type: object
                      properties:
                        index:
                          type: integer
                        message:
                          type: object
                          properties:
                            role:
                              type: string
                            content:
                              type: string
                          required:
                            - role
                            - content
                          x-apifox-orders:
                            - role
                            - content
                        finish_reason:
                          type: string
                      x-apifox-orders:
                        - index
                        - message
                        - finish_reason
                  usage:
                    type: object
                    properties:
                      prompt_tokens:
                        type: integer
                      completion_tokens:
                        type: integer
                      total_tokens:
                        type: integer
                    required:
                      - prompt_tokens
                      - completion_tokens
                      - total_tokens
                    x-apifox-orders:
                      - prompt_tokens
                      - completion_tokens
                      - total_tokens
                required:
                  - id
                  - object
                  - created
                  - choices
                  - usage
                x-apifox-orders:
                  - id
                  - object
                  - created
                  - choices
                  - usage
              example:
                id: chatcmpl-123
                object: chat.completion
                created: 1677652288
                choices:
                  - index: 0
                    message:
                      role: assistant
                      content: |-


                        Hello there, how may I assist you today?
                    finish_reason: stop
                usage:
                  prompt_tokens: 9
                  completion_tokens: 12
                  total_tokens: 21
          headers: {}
          x-apifox-name: OK
      security: []
      x-apifox-folder: 硅基API接口对接/绘画模型/GPT Image 系列
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/8003973/apis/api-434040370-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: https://api.guijiapi.net
    description: 正式环境
security: []

```

# 2.grok-4.2-image、grok-4.1-image、grok-4-image、grok-3-image
# 创建 Image

## OpenAPI Specification

```yaml
openapi: 3.0.1
info:
  title: ''
  description: ''
  version: 1.0.0
paths:
  /v1/images/generations:
    post:
      summary: 创建 Image
      deprecated: false
      description: ''
      tags:
        - '硅基API接口对接/绘画模型/Grok Image 系列 '
      parameters:
        - name: Authorization
          in: header
          description: ''
          required: false
          example: Bearer {{YOUR_API_KEY}}
          schema:
            type: string
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                prompt:
                  type: string
                  description: 所需图像的文本描述。最大长度为 1000 个字符。
                size:
                  type: string
                  description: |-
                    生成图像的尺寸：
                    960x960、720x1280、1280x720、1168x784、784x1168
                model:
                  type: string
                  description: 用于生成图像的模型。
              x-apifox-orders:
                - model
                - prompt
                - size
              required:
                - prompt
                - model
            example:
              model: grok-3-image
              prompt: a cat
              size: 960x960
      responses:
        '200':
          description: ''
          content:
            application/json:
              schema:
                type: object
                properties: {}
                x-apifox-orders: []
              example:
                created: 1773127037
                data:
                  - url: >-
                      https://pub-85624410c6c44bdb802187ae2bd8afff.r2.dev/grok/8903fc79-152b-4b80-b384-d74ae6775b07.jpg
                usage:
                  generated_images: 1
                  output_tokens: 16384
                  total_tokens: 16384
          headers: {}
          x-apifox-name: 成功
      security: []
      x-apifox-folder: '硅基API接口对接/绘画模型/Grok Image 系列 '
      x-apifox-status: released
      x-run-in-apifox: https://app.apifox.com/web/project/8003973/apis/api-434040373-run
components:
  schemas: {}
  securitySchemes: {}
servers:
  - url: https://api.guijiapi.net
    description: 正式环境
security: []

```

