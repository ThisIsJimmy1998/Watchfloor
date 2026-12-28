// From the project root, compile with clang++ -std=c++20 -fobjc-arc
// -framework Foundation Tests/CellClientTests.mm -o /tmp/WatchCellTest
// All tasks use a private scheme served by this in-memory URL protocol.
#include "../Source/Watchfloor/Simulation/CellTransport.inl"
#include <cassert>
#include <cstdio>

static NSString* const Dummy = @"fixture-value-not-a-key";

static NSData* Payload(int Provider,NSString* Text)
{
    id Object = Provider==1 ?
        @{@"content":@[@{@"type":@"thinking"},@{@"type":@"text",@"text":Text}]} :
        @{@"choices":@[@{@"message":@{@"content":Text}}]};
    return [NSJSONSerialization dataWithJSONObject:Object options:0 error:nil];
}

@interface WFMockCell : NSURLProtocol
@end
@implementation WFMockCell
+ (BOOL)canInitWithRequest:(NSURLRequest*)request { return [request.URL.scheme isEqual:@"wfcell-test"]; }
+ (NSURLRequest*)canonicalRequestForRequest:(NSURLRequest*)request { return request; }
- (void)startLoading
{
    NSURL* URL = self.request.URL;
    const NSInteger Code = URL.lastPathComponent.integerValue;
    if(Code==408) {
        NSError* Error = [NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorTimedOut
            userInfo:@{NSLocalizedDescriptionKey:Dummy}];
        [self.client URLProtocol:self didFailWithError:Error];
        return;
    }
    NSHTTPURLResponse* Response = [[NSHTTPURLResponse alloc] initWithURL:URL statusCode:Code
        HTTPVersion:@"HTTP/1.1" headerFields:@{@"Content-Type":@"application/json"}];
    [self.client URLProtocol:self didReceiveResponse:Response cacheStoragePolicy:NSURLCacheStorageNotAllowed];
#if !__has_feature(objc_arc)
    [Response release];
#endif
    NSString* Text = [URL.host isEqual:@"command"] ? @"{\"plan\":\"maneuver\",\"orders\":[\"c2\",\"c4\"]}" :
        [URL.host isEqual:@"ruling"] ? @"{\"ruling\":\"deny\",\"reason\":\"There is no remaining collection window.\"}" :
        [URL.host isEqual:@"badcase"] ? @"{\"ruling\":\"deny\",\"reason\":\"fixture-value-not-a-key\"}" :
        [URL.host isEqual:@"echo"] ? @"{\"message\":\"fixture-value-not-a-key\"}" :
        Code==200 ? @"{\"check\":\"ready\"}" : Dummy;
    [self.client URLProtocol:self didLoadData:Payload([self.request valueForHTTPHeaderField:@"x-api-key"] ? 1 : 0,Text)];
    [self.client URLProtocolDidFinishLoading:self];
}
- (void)stopLoading {}
@end

static void Send(int Provider,NSInteger Code,NSString* ExpectedError,NSString* Host = @"test")
{
    NSString* Field = [Host isEqual:@"echo"] ? @"message" : [Host isEqual:@"test"] ? @"check" :
        [Host isEqual:@"badcase"] ? @"ruling" : Host;
    NSURLSessionConfiguration* Config = wf::cell::Configuration();
    assert(Config.timeoutIntervalForResource==15 && Config.timeoutIntervalForRequest==15);
    assert(!Config.HTTPCookieStorage && !Config.URLCache && !Config.HTTPShouldSetCookies && !Config.URLCredentialStorage);
    Config.protocolClasses = @[[WFMockCell class]];
    NSMutableURLRequest* Request = [wf::cell::Build(Provider,@"sample",Dummy,@"Respond with JSON.",Field) mutableCopy];
    Request.URL = [NSURL URLWithString:[NSString stringWithFormat:@"wfcell-test://%@/%ld",Host,(long)Code]];
    dispatch_semaphore_t Signal = dispatch_semaphore_create(0);
    wf::cell::Start(Config,Request,Provider,Field,^(NSString* Value,NSString* Error){
        if(ExpectedError) assert(!Value && [ExpectedError isEqual:Error]);
        else if([Field isEqual:@"check"]) assert(!Error && [Value isEqual:@"ready"]);
        else {
            assert(!Error && Value && ![Value containsString:Dummy]);
            NSDictionary* Reply=wf::cell::JsonObject([Value dataUsingEncoding:NSUTF8StringEncoding]);
            if([Field isEqual:@"command"]) {
                assert([Reply[@"plan"] isEqual:@"maneuver"]);
                NSArray* Orders=Reply[@"orders"];
                assert(Orders.count==2 && [Orders[0] isEqual:@"c2"] && [Orders[1] isEqual:@"c4"]);
            } else assert([Reply[@"ruling"] isEqual:@"deny"] && [Reply[@"reason"] length]>12);
        }
        dispatch_semaphore_signal(Signal);
    });
    assert(dispatch_semaphore_wait(Signal,dispatch_time(DISPATCH_TIME_NOW,3*NSEC_PER_SEC))==0);
#if !__has_feature(objc_arc)
    [Request release];
    dispatch_release(Signal);
#endif
}

int main()
{
    @autoreleasepool {
        NSString* const Endpoints[] = {@"https://api.openai.com/v1/chat/completions",
            @"https://api.anthropic.com/v1/messages",@"https://openrouter.ai/api/v1/chat/completions"};
        for(int I=0;I<3;++I) {
            NSURLRequest* R = wf::cell::Build(I,@"model-3.1",Dummy,@"JSON check",@"check");
            assert([R.URL.absoluteString isEqual:Endpoints[I]] && [R.HTTPMethod isEqual:@"POST"]);
            if(I==1) {
                assert(![R valueForHTTPHeaderField:@"Authorization"]);
                assert([[R valueForHTTPHeaderField:@"x-api-key"] isEqual:Dummy]);
                assert([[R valueForHTTPHeaderField:@"anthropic-version"] isEqual:@"2023-06-01"]);
            } else {
                assert([[R valueForHTTPHeaderField:@"Authorization"] isEqual:[@"Bearer " stringByAppendingString:Dummy]]);
                assert(![R valueForHTTPHeaderField:@"x-api-key"]);
            }
            for(NSString* Field in @[@"command",@"ruling"]) {
                assert(wf::cell::Build(I,@"model-3.1",Dummy,@"Exercise decision",Field));
                NSString* Input=[Field isEqual:@"command"] ? @"{\"plan\":\"screen\",\"orders\":[\"c1\",\"c3\"]}" :
                    @"{\"ruling\":\"partial\",\"reason\":\"Delivery is pending.\"}";
                NSString* Parsed=wf::cell::Parse(Payload(I,Input),I,Field);
                assert(Parsed && [wf::cell::JsonObject([Parsed dataUsingEncoding:NSUTF8StringEncoding])
                    isEqual:wf::cell::JsonObject([Input dataUsingEncoding:NSUTF8StringEncoding])]);
                assert(!wf::cell::Parse(Payload(I,@"{\"plan\":\"recon\",\"orders\":[\"c1\",\"c2\",\"c3\"]}"),I,Field));
                assert(!wf::cell::Parse(Payload(I,@"{\"ruling\":\"deny\",\"reason\":null}"),I,Field));
                assert(!wf::cell::Parse(Payload(I,@"{\"ruling\":\"deny\",\"reason\":\"An invalid reply.\",\"score\":100}"),I,Field));
            }
            NSDictionary* Body = wf::cell::JsonObject(R.HTTPBody);
            assert([Body[@"model"] isEqual:@"model-3.1"] && [Body[@"messages"][0][@"content"] isEqual:@"JSON check"]);
            assert(![Body.description containsString:Dummy]);
            assert(Body[(I==0 ? @"max_completion_tokens" : @"max_tokens")]);
            assert([wf::cell::Parse(Payload(I,@"{\"choice\":\"c12\"}"),I,@"choice") isEqual:@"c12"]);
            assert([wf::cell::Parse(Payload(I,@"```json\n{\"check\":\"ready\"}\n```"),I,@"check") isEqual:@"ready"]);
            assert(!wf::cell::Parse(Payload(I,@"{\"check\":\"not ready\"}"),I,@"check"));
            assert([wf::cell::Parse(Payload(I,@"{\"message\":\"A new report has arrived.\"}"),I,@"message") isEqual:@"A new report has arrived."]);
            for(NSString* Bad in @[@"", @"null", @"[]", @"{\"choice\":\"c1\",\"t\":7}", @"{\"choice\":false}",
                @"{\"choice\":\"c0\"}", @"{\"choice\":\"c1\\n\"}", @"{\"message\":\"unexpected\"}"]) {
                assert(!wf::cell::Parse(Payload(I,Bad),I,@"choice"));
            }
            for(NSString* Bad in @[@"[]",@"{}",@"{\"choices\":[null]}",@"{\"content\":[null]}",
                @"{\"choices\":[{\"message\":24}]}",@"{\"error\":\"secret\"}"]) {
                assert(!wf::cell::Parse([Bad dataUsingEncoding:NSUTF8StringEncoding],I,@"check"));
            }
            Send(I,200,nil);
            Send(I,401,@"API key rejected.");
            Send(I,302,@"Provider redirect blocked.");
            Send(I,408,@"Provider timed out.");
            Send(I,429,@"Rate limit or quota reached.");
            Send(I,200,@"Invalid model reply.",@"echo");
            Send(I,200,nil,@"command");
            Send(I,200,nil,@"ruling");
            Send(I,200,@"Invalid model reply.",@"badcase");
        }
        assert(!wf::cell::Build(3,@"model",Dummy,@"test",@"check"));
        assert(!wf::cell::Build(0,@"model",@"foo\r\nheader: value",@"test",@"check"));
        assert(!wf::cell::Build(0,@"model",Dummy,Dummy,@"check"));
        assert(!wf::cell::Build(0,@"model",Dummy,@"test",@"unknown"));
        __block bool Refused = false;
        WFCellRedirectGuard* Guard = [WFCellRedirectGuard new];
        NSURLRequest* Redirect = [NSURLRequest requestWithURL:[NSURL URLWithString:@"wfcell-test://blocked/"]];
        NSURLSession* Session = [NSURLSession sessionWithConfiguration:wf::cell::Configuration()];
        NSURLSessionDataTask* Task = [Session dataTaskWithRequest:Redirect];
        NSHTTPURLResponse* Reply = [[NSHTTPURLResponse alloc] initWithURL:Redirect.URL statusCode:302
            HTTPVersion:@"HTTP/1.1" headerFields:nil];
        [Guard URLSession:Session task:Task willPerformHTTPRedirection:Reply newRequest:Redirect completionHandler:^(NSURLRequest* Forward){
            Refused = !Forward;
        }];
        [Session invalidateAndCancel];
        assert(Refused);
#if !__has_feature(objc_arc)
        [Reply release];
        [Guard release];
#endif
        puts("Three providers, 27 in-memory sessions, request and response validation, timeout, redaction and redirect refusal passed.");
    }
}
