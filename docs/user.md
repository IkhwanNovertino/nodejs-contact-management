# User API Spec

## Register User API

##### Endpoint : POST /api/users

Request Body :

```json
{
  "username": "NovemIsh",
  "password": "rahasia",
  "name": "November Ish"
}
```

Response Body Success :

```json
{
  "data": {
    "username": "NovemIsh",
    "name": "November Ish"
  }
}
```

Response Body Errors :

```json
{
  "errors": "username already registered"
}
```

## Login User API

##### Endpoint : POST /api/users/login

Request Body :

```json
{
  "username": "NovemIsh",
  "password": "rahasia"
}
```

Response Body Success :

```json
{
  "data": {
    "token": "unique-token"
  }
}
```

Response Body Errors :

```json
{
  "errors": "username and password wrong"
}
```

## Update User API

##### Endpoint : PATCH /api/users/current

Headers :

- Authorization : token

Request Body :

```json
{
  "name": "November Ash", //optional
  "password": "new password" //optional
}
```

Response Body Success :

```json
{
  "data": {
    "username": "NovemIsh",
    "name": "November Ash"
  }
}
```

Response Body Errors :

```json
{
  "errors": "name length max 100"
}
```

## Get User API

##### Endpoint : GET /api/users/current

Headers :

- Authorization : token

Response Body Success :

```json
{
  "data": {
    "username": "NovemIsh",
    "name": "November Ash"
  }
}
```

Response Body Errors :

```json
{
  "errors": "Unauthorized"
}
```

## Logout User API

##### Endpoint : DELETE /api/users/logout

Headers :

- Authorization : token

Response Body Success :

```json
{
  "data": "OK"
}
```

Response Body Errors :

```json
{
  "errors": "Unauthorized"
}
```