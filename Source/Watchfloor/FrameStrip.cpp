#include "FrameStrip.h"
#include <CoreGraphics/CoreGraphics.h>
#include <CoreText/CoreText.h>
#include <algorithm>

namespace WatchChip
{
static bool Label(CGContextRef Context,int Width,const char* Text,bool Heading)
{
    if(!Text || !Text[0]) return false;
    auto Value=CFStringCreateWithCString(nullptr,Text,kCFStringEncodingUTF8);
    if(!Value) return false;
    auto Font=CTFontCreateWithName(Heading?CFSTR("Menlo-Bold"):CFSTR("Menlo-Regular"),Heading?16:14,nullptr);
    if(!Font) { CFRelease(Value); return false; }
    const void* Keys[]={kCTFontAttributeName,kCTForegroundColorFromContextAttributeName};
    const void* Values[]={Font,kCFBooleanTrue};
    auto Attributes=CFDictionaryCreate(nullptr,Keys,Values,2,&kCFTypeDictionaryKeyCallBacks,&kCFTypeDictionaryValueCallBacks);
    auto Attributed=Attributes?CFAttributedStringCreate(nullptr,Value,Attributes):nullptr;
    auto Line=Attributed?CTLineCreateWithAttributedString(Attributed):nullptr;
    if(Line)
    {
        const double TextWidth=CTLineGetTypographicBounds(Line,nullptr,nullptr,nullptr);
        CGContextSaveGState(Context);
        if(Heading) CGContextSetRGBFillColor(Context,.875,.922,.942,1.);
        else CGContextSetRGBFillColor(Context,.625,.706,.753,1.);
        CGContextTranslateCTM(Context,14,Heading?27:8);
        CGContextScaleCTM(Context,std::min(1.,(Width-28)/std::max(1.,TextWidth)),1.);
        CGContextSetTextPosition(Context,0,0);
        CTLineDraw(Line,Context);
        CGContextRestoreGState(Context);
    }
    const bool Ok=Line!=nullptr;
    if(Line) CFRelease(Line);
    if(Attributed) CFRelease(Attributed);
    if(Attributes) CFRelease(Attributes);
    CFRelease(Font);
    CFRelease(Value);
    return Ok;
}

bool Caption(std::uint8_t* Strip,int Width,const char* Title,const char* Description)
{
    if(!Strip || Width<64 || Width>65536) return false;
    auto Color=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
    if(!Color) return false;
    auto Context=CGBitmapContextCreate(Strip,Width,Rows,8,4*Width,Color,
        CGBitmapInfo(kCGBitmapByteOrder32Little)|CGBitmapInfo(kCGImageAlphaPremultipliedFirst));
    CGColorSpaceRelease(Color);
    if(!Context) return false;
    CGContextSetRGBFillColor(Context,.020,.063,.102,1.);
    CGContextFillRect(Context,CGRectMake(0,0,Width,Rows));
    const bool Ok=Label(Context,Width,Title,true) && Label(Context,Width,Description,false);
    CGContextRelease(Context);
    return Ok;
}
}
