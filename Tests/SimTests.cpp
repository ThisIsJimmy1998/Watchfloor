// Exercise the cooked script in a bare system JavaScriptCore context, as the Mac
// player does. Each exercise is data passed to JS as a string, never evaluated.
#include <JavaScriptCore/JavaScript.h>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <iterator>
#include <stdexcept>
#include <string>

namespace {
class String {
public:
    explicit String(JSStringRef value) : ref(value) {}
    explicit String(const std::string& utf8) : ref(JSStringCreateWithUTF8CString(utf8.c_str())) {}
    String(const String&) = delete;
    String& operator=(const String&) = delete;
    ~String() { if (ref) JSStringRelease(ref); }
    operator JSStringRef() const { return ref; }
    std::string utf8() const {
        if (!ref) return "(null)";
        std::string result(JSStringGetMaximumUTF8CStringSize(ref), '\0');
        auto n = JSStringGetUTF8CString(ref, result.data(), result.size());
        result.resize(n ? n-1 : 0);
        return result;
    }
private:
    JSStringRef ref;
};

std::string readFile(const char* file) {
    std::ifstream input(file, std::ios::binary);
    if (!input) throw std::runtime_error(std::string("Missing file ") + file);
    return std::string(std::istreambuf_iterator<char>(input), {});
}
std::string describe(JSContextRef context, JSValueRef value) {
    return String(JSValueToStringCopy(context, value, nullptr)).utf8();
}
void checkException(JSContextRef context, JSValueRef exception) {
    if (!exception) return;
    std::string why = describe(context, exception);
    if (JSValueIsObject(context, exception)) {
        const auto error = JSValueToObject(context, exception, nullptr);
        auto stack = JSObjectGetProperty(context, error, String("stack"), nullptr);
        if (stack) why += "\n" + describe(context, stack);
    }
    throw std::runtime_error(why);
}
void evaluate(JSContextRef context, const char* file) {
    JSValueRef exception = nullptr;
    JSEvaluateScript(context, String(readFile(file)), nullptr, String(file), 1, &exception);
    checkException(context, exception);
}
void exercise(JSContextRef context, const char* path) {
    JSValueRef exception = nullptr;
    auto global = JSContextGetGlobalObject(context);
    auto fn = JSObjectGetProperty(context, global, String("testWatch"), &exception);
    checkException(context, exception);
    if (!JSValueIsObject(context, fn)) throw std::runtime_error("Missing testWatch");
    auto run = JSValueToObject(context, fn, nullptr);
    JSValueRef arg = JSValueMakeString(context, String(readFile(path)));
    auto reply = JSObjectCallAsFunction(context, run, nullptr, 1, &arg, &exception);
    checkException(context, exception);
    std::cout << describe(context, reply) << '\n';
}
}

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: SimTests standard-42.json heavy-14.json\n";
        return EXIT_FAILURE;
    }
    auto context = JSGlobalContextCreate(nullptr);
    try {
        evaluate(context, "Content/Rules/watch.js");
        evaluate(context, "Tests/FlightContinuity.js");
        evaluate(context, "Tests/Exercise.js");
        exercise(context, argv[1]);
        exercise(context, argv[2]);
    } catch (const std::exception& e) {
        std::cerr << e.what() << '\n';
        JSGlobalContextRelease(context);
        return EXIT_FAILURE;
    }
    JSGlobalContextRelease(context);
    return EXIT_SUCCESS;
}
