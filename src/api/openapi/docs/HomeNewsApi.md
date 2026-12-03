# HomeNewsApi

All URIs are relative to *https://test-api.zeroone.it.kr*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**getHomeNews**](#gethomenews) | **GET** /api/v1/home/news | |

# **getHomeNews**
> BaseResponseNewsHomeResponse getHomeNews()


### Example

```typescript
import {
    HomeNewsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new HomeNewsApi(configuration);

const { status, data } = await apiInstance.getHomeNews();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**BaseResponseNewsHomeResponse**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

