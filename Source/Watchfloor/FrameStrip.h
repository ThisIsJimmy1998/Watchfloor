#pragma once
#include <cstdint>

// The caller owns a fresh BGRA8 output buffer. Only the last 46 rows are drawn.
namespace WatchChip
{
inline constexpr int Rows=46;
bool Caption(std::uint8_t* Strip,int Width,const char* Title,const char* Description);
}
