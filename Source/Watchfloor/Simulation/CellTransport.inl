// Foundation transport shared with the offline provider fixtures. The caller
// selects a provider by index, never by supplying a URL or arbitrary headers.
#import <Foundation/Foundation.h>

@interface WFCellRedirectGuard : NSObject <NSURLSessionTaskDelegate>
@end
@implementation WFCellRedirectGuard
- (void)URLSession:(NSURLSession*)session task:(NSURLSessionTask*)task
    willPerformHTTPRedirection:(NSHTTPURLResponse*)response newRequest:(NSURLRequest*)request
    completionHandler:(void (^)(NSURLRequest*))completionHandler
{
    completionHandler(nil);
}
@end

namespace wf::cell {
using Completion = void (^)(NSString*, NSString*);
static constexpr NSTimeInterval TimeoutSeconds = 15;

static NSURLSessionConfiguration* Configuration()
{
    NSURLSessionConfiguration* Config = [NSURLSessionConfiguration ephemeralSessionConfiguration];
    Config.timeoutIntervalForRequest = TimeoutSeconds;
    Config.timeoutIntervalForResource = TimeoutSeconds;
    Config.waitsForConnectivity = NO;
    Config.URLCache = nil;
    Config.requestCachePolicy = NSURLRequestReloadIgnoringLocalCacheData;
    Config.HTTPShouldSetCookies = NO;
    Config.HTTPCookieStorage = nil;
    Config.URLCredentialStorage = nil;
    return Config;
}

static NSURLRequest* Build(int Provider,NSString* Model,NSString* Key,NSString* Prompt,NSString* Field)
{
    if(Provider<0 || Provider>2 || !Model.length || Model.length>256 || !Prompt.length || !Key.length ||
       Key.length>8192 || !([Field isEqualToString:@"choice"] || [Field isEqualToString:@"message"] ||
       [Field isEqualToString:@"command"] || [Field isEqualToString:@"ruling"] ||
       [Field isEqualToString:@"check"])) return nil;
    for(NSUInteger I=0;I<Key.length;++I) {
        const unichar Ch = [Key characterAtIndex:I];
        if(Ch<33 || Ch>126) return nil;
    }
    if([Model rangeOfCharacterFromSet:NSCharacterSet.whitespaceAndNewlineCharacterSet].location!=NSNotFound ||
       [Model rangeOfCharacterFromSet:NSCharacterSet.controlCharacterSet].location!=NSNotFound ||
       [Model containsString:Key] || [Prompt containsString:Key]) return nil;

    NSString* const Endpoints[] = {@"https://api.openai.com/v1/chat/completions",
        @"https://api.anthropic.com/v1/messages", @"https://openrouter.ai/api/v1/chat/completions"};
    NSMutableURLRequest* Request = [NSMutableURLRequest requestWithURL:[NSURL URLWithString:Endpoints[Provider]]
        cachePolicy:NSURLRequestReloadIgnoringLocalCacheData timeoutInterval:TimeoutSeconds];
    Request.HTTPMethod = @"POST";
    Request.HTTPShouldHandleCookies = NO;
    [Request setValue:@"application/json" forHTTPHeaderField:@"Content-Type"];
    [Request setValue:@"application/json" forHTTPHeaderField:@"Accept"];
    [Request setValue:@"no-store" forHTTPHeaderField:@"Cache-Control"];
    NSMutableDictionary* Body = [NSMutableDictionary dictionaryWithDictionary:@{
        @"model":Model, @"messages":@[@{@"role":@"user", @"content":Prompt}]
    }];
    if(Provider==1) {
        [Request setValue:@"2023-06-01" forHTTPHeaderField:@"anthropic-version"];
        [Request setValue:Key forHTTPHeaderField:@"x-api-key"];
    } else {
        [Request setValue:[@"Bearer " stringByAppendingString:Key] forHTTPHeaderField:@"Authorization"];
    }
    if(Provider==0) {
        Body[@"max_completion_tokens"] = @768;
        Body[@"store"] = @NO;
    } else Body[@"max_tokens"] = @384;
    Request.HTTPBody = [NSJSONSerialization dataWithJSONObject:Body options:0 error:nil];
    return Request.HTTPBody.length ? Request : nil;
}

static NSString* Failure(NSInteger Code)
{
    switch(Code) {
        case 400: case 404: case 422: return @"Check the model name and API compatibility.";
        case 401: return @"API key rejected.";
        case 402: return @"Check the provider account balance.";
        case 403: return @"Model access denied.";
        case 408: case 504: return @"Provider timed out.";
        case 429: return @"Rate limit or quota reached.";
        default:
            if(Code>=300 && Code<400) return @"Provider redirect blocked.";
            return @"Provider unavailable.";
    }
}

static NSDictionary* JsonObject(NSData* Data)
{
    if(!Data.length || Data.length>128*1024) return nil;
    id Value = [NSJSONSerialization JSONObjectWithData:Data options:0 error:nil];
    return [Value isKindOfClass:[NSDictionary class]] ? Value : nil;
}

static NSString* Parse(NSData* Data,int Provider,NSString* Field)
{
    NSDictionary* Envelope = JsonObject(Data);
    if(!Envelope || Envelope[@"error"]) return nil;
    NSString* Text = nil;
    if(Provider==1) {
        NSArray* Content = Envelope[@"content"];
        if(![Content isKindOfClass:[NSArray class]]) return nil;
        for(NSDictionary* Part in Content) {
            if(![Part isKindOfClass:[NSDictionary class]]) return nil;
            if([Part[@"type"] isEqual:@"text"]) {
                if(Text) return nil;
                Text = Part[@"text"];
            }
        }
    } else {
        NSArray* Choices = Envelope[@"choices"];
        if(![Choices isKindOfClass:[NSArray class]] || Choices.count!=1) return nil;
        NSDictionary* Choice = Choices.firstObject;
        if(![Choice isKindOfClass:[NSDictionary class]]) return nil;
        NSDictionary* Message = Choice[@"message"];
        if(![Message isKindOfClass:[NSDictionary class]]) return nil;
        Text = Message[@"content"];
    }
    if(![Text isKindOfClass:[NSString class]] || Text.length>1024) return nil;
    Text = [Text stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
    // Some models enclose even a JSON-only response in a Markdown code fence.
    if([Text hasPrefix:@"```"] && [Text hasSuffix:@"```"]) {
        const NSUInteger Start = [Text.lowercaseString hasPrefix:@"```json"] ? 7 : 3;
        if(Text.length<=Start+3) return nil;
        Text = [Text substringWithRange:NSMakeRange(Start,Text.length-Start-3)];
    }
    NSDictionary* Object = JsonObject([Text dataUsingEncoding:NSUTF8StringEncoding]);
    // Only a bounded game decision crosses to the rules engine. Re-encode
    // after parsing so escaped data cannot evade the credential echo check.
    if([Field isEqualToString:@"command"] || [Field isEqualToString:@"ruling"]) {
        if(Object.count!=2) return nil;
        auto Token=[](id Entry,NSString* Pattern) {
            return [Entry isKindOfClass:[NSString class]] && [Entry length]<=32 &&
                [Entry rangeOfString:Pattern options:NSRegularExpressionSearch].location!=NSNotFound;
        };
        if([Field isEqualToString:@"command"]) {
            NSArray* Orders=Object[@"orders"];
            if(!Token(Object[@"plan"],@"^[a-z]+$") || ![Orders isKindOfClass:[NSArray class]] ||
                Orders.count<1 || Orders.count>2) return nil;
            for(id Order in Orders) if(!Token(Order,@"^c[1-9][0-9]{0,4}$")) return nil;
        } else {
            NSString* Reason=Object[@"reason"];
            if(!Token(Object[@"ruling"],@"^[a-z][a-z0-9_-]*$") || ![Reason isKindOfClass:[NSString class]] ||
                Reason.length<12 || Reason.length>180 ||
                [Reason rangeOfCharacterFromSet:NSCharacterSet.controlCharacterSet].location!=NSNotFound) return nil;
        }
        NSData* Encoded=[NSJSONSerialization dataWithJSONObject:Object options:0 error:nil];
        NSString* Result=[[NSString alloc] initWithData:Encoded encoding:NSUTF8StringEncoding];
#if __has_feature(objc_arc)
        return Result;
#else
        return [Result autorelease];
#endif
    }
    NSString* Value = Object[Field];
    if(Object.count!=1 || ![Value isKindOfClass:[NSString class]] || !Value.length || Value.length>180 ||
       [Value rangeOfCharacterFromSet:NSCharacterSet.controlCharacterSet].location!=NSNotFound) return nil;
    if([Field isEqualToString:@"check"]) return [Value isEqualToString:@"ready"] ? Value : nil;
    if([Field isEqualToString:@"choice"] &&
       [Value rangeOfString:@"^c[1-9][0-9]{0,4}$" options:NSRegularExpressionSearch].location==NSNotFound)
        return nil;
    return Value;
}

static void Start(NSURLSessionConfiguration* Config,NSURLRequest* Request,int Provider,NSString* Field,Completion Done)
{
    WFCellRedirectGuard* Guard = [WFCellRedirectGuard new];
    NSURLSession* Session = [NSURLSession sessionWithConfiguration:Config delegate:Guard delegateQueue:nil];
#if !__has_feature(objc_arc)
    [Guard release];
#endif
    NSString* Secret = [Request valueForHTTPHeaderField:Provider==1 ? @"x-api-key" : @"Authorization"];
    if(Provider!=1) Secret = [Secret substringFromIndex:7];
    NSURLSessionDataTask* Task = [Session dataTaskWithRequest:Request
        completionHandler:^(NSData* Data,NSURLResponse* Response,NSError* Error) {
            if(Error || ![Response isKindOfClass:[NSHTTPURLResponse class]]) {
                Done(nil,Error.code==NSURLErrorTimedOut ? @"Provider timed out." : @"Could not reach provider.");
                return;
            }
            const NSInteger Code = ((NSHTTPURLResponse*)Response).statusCode;
            if(Code!=200) { Done(nil,Failure(Code)); return; }
            NSString* Value = Parse(Data,Provider,Field);
            if(!Value || [Value containsString:Secret]) {
                Done(nil,@"Invalid model reply.");
                return;
            }
            Done(Value,nil);
        }];
    [Task resume];
    [Session finishTasksAndInvalidate];
}
}
