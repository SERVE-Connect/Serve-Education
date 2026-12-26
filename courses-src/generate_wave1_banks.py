#!/usr/bin/env python3
"""Generate verified Wave 1 drill banks: 55 Python coding drills (p01-3) + 210 SQL interview drills (p03-3)."""
import json
import os
import sqlite3

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
QC_DB = os.path.join(ROOT, "courses-src", "shared", "quickcommerce_db.py")


def build_python_55():
    specs = [
        # (id, diff, topic, title, prompt, starter, solution, test_expr, hint)
        ("PY01","Easy","Basics","Swap two values","Return <code>(b, a)</code>.","def swap(a, b):\n    pass\n","def swap(a, b):\n    return (b, a)\n","swap(3, 7) == (7, 3)","Use tuple packing return (b, a)."),
        ("PY02","Easy","Basics","Celsius to Fahrenheit","Convert <code>c</code> via <code>c * 9/5 + 32</code>.","def c_to_f(c):\n    pass\n","def c_to_f(c):\n    return c * 9 / 5 + 32\n","c_to_f(0) == 32 and c_to_f(100) == 212","Apply formula c * 9 / 5 + 32."),
        ("PY03","Easy","Basics","Is even number","Return <code>True</code> if <code>n</code> is even.","def is_even(n):\n    pass\n","def is_even(n):\n    return n % 2 == 0\n","is_even(4) is True and is_even(7) is False","Check remainder with n % 2 == 0."),
        ("PY04","Easy","Basics","Clamp value to range","Restrict <code>x</code> inside <code>[lo, hi]</code>.","def clamp(x, lo, hi):\n    pass\n","def clamp(x, lo, hi):\n    return max(lo, min(hi, x))\n","clamp(15, 0, 10) == 10 and clamp(-3, 0, 10) == 0 and clamp(5, 0, 10) == 5","Nest max(lo, min(hi, x))."),
        ("PY05","Easy","Basics","Absolute difference","Return <code>|a - b|</code>.","def abs_diff(a, b):\n    pass\n","def abs_diff(a, b):\n    return abs(a - b)\n","abs_diff(3, 10) == 7 and abs_diff(10, 3) == 7","Use built-in abs(a - b)."),
        ("PY06","Easy","Basics","Leap year checker","Return <code>True</code> if year is a leap year.","def is_leap(y):\n    pass\n","def is_leap(y):\n    return (y % 4 == 0 and y % 100 != 0) or (y % 400 == 0)\n","is_leap(2024) is True and is_leap(1900) is False and is_leap(2000) is True","Divisible by 4 and not 100, or divisible by 400."),
        ("PY07","Easy","Basics","Factorial (loop)","Return <code>n!</code> for <code>n >= 0</code>.","def fact(n):\n    pass\n","def fact(n):\n    r=1\n    for i in range(2,n+1): r*=i\n    return r\n","fact(0) == 1 and fact(5) == 120","Multiply r from 2 to n."),
        ("PY08","Easy","Basics","Sum of digits","Return sum of digits in positive integer <code>n</code>.","def digit_sum(n):\n    pass\n","def digit_sum(n):\n    return sum(int(d) for d in str(abs(n)))\n","digit_sum(942) == 15 and digit_sum(0) == 0","Convert to str and sum int(ch)."),
        ("PY09","Easy","Strings","Reverse a string","Return <code>s</code> reversed.","def rev_str(s):\n    pass\n","def rev_str(s):\n    return s[::-1]\n","rev_str('data') == 'atad'","Use slicing s[::-1]."),
        ("PY10","Easy","Strings","Count vowels","Count <code>a,e,i,o,u</code> (case-insensitive).","def count_vowels(s):\n    pass\n","def count_vowels(s):\n    return sum(1 for c in s.lower() if c in 'aeiou')\n","count_vowels('Margdarshak') == 3","Lowercase s and check c in 'aeiou'."),
        ("PY11","Easy","Strings","Palindrome check","Return <code>True</code> ignoring case & spaces.","def is_pal(s):\n    pass\n","def is_pal(s):\n    t=''.join(c.lower() for c in s if c.isalnum())\n    return t==t[::-1]\n","is_pal('Race car') is True and is_pal('python') is False","Keep alnum chars lowercased, compare with reverse."),
        ("PY12","Easy","Strings","Slugify headline","Lowercase, strip, replace spaces with <code>-</code>.","def slugify(s):\n    pass\n","def slugify(s):\n    return '-'.join(s.lower().split())\n","slugify('  Hello  World ') == 'hello-world'","Use '-'.join(s.lower().split())."),
        ("PY13","Easy","Strings","Mask phone number","Keep last 4 digits, replace rest with <code>*</code>.","def mask_phone(s):\n    pass\n","def mask_phone(s):\n    return '*'*max(0,len(s)-4)+s[-4:]\n","mask_phone('9876543210') == '******3210'","Repeat '*' len(s)-4 times + s[-4:]."),
        ("PY14","Medium","Strings","Anagram test","Return <code>True</code> if <code>a</code> & <code>b</code> are anagrams (ignoring spaces/case).","def is_anagram(a, b):\n    pass\n","def is_anagram(a, b):\n    f=lambda x: sorted(c for c in x.lower() if c!=' ')\n    return f(a)==f(b)\n","is_anagram('Listen','Silent') is True and is_anagram('ab','bc') is False","Compare sorted non-space lowercase characters."),
        ("PY15","Medium","Strings","First non-repeating char","Return first char appearing once, else <code>None</code>.","def first_unique(s):\n    pass\n","def first_unique(s):\n    cnt={}\n    for c in s: cnt[c]=cnt.get(c,0)+1\n    for c in s:\n        if cnt[c]==1: return c\n    return None\n","first_unique('aabbcdd') == 'c' and first_unique('aabb') is None","Count characters first, then scan s in order."),
        ("PY16","Medium","Strings","Run-length encode","Compress <code>'aaabb'</code> → <code>'a3b2'</code>.","def rle(s):\n    pass\n","def rle(s):\n    if not s: return ''\n    out=[]; cur=s[0]; k=1\n    for c in s[1:]:\n        if c==cur: k+=1\n        else: out.append(f'{cur}{k}'); cur=c; k=1\n    out.append(f'{cur}{k}'); return ''.join(out)\n","rle('aaabbc') == 'a3b2c1' and rle('') == ''","Track current char and consecutive count."),
        ("PY17","Medium","Strings","Extract email domain","Return domain after <code>@</code> lowercased.","def email_domain(e):\n    pass\n","def email_domain(e):\n    return e.strip().lower().split('@')[-1]\n","email_domain('Aarav@SERVE.org') == 'serve.org'","Split on '@' and take [-1]."),
        ("PY18","Medium","Strings","Camel to snake case","Convert <code>'totalSalesINR'</code> → <code>'total_sales_inr'</code> or <code>'userId'</code> → <code>'user_id'</code>.","def to_snake(s):\n    pass\n","def to_snake(s):\n    out=[]\n    for i,c in enumerate(s):\n        if c.isupper() and i>0: out.append('_')\n        out.append(c.lower())\n    return ''.join(out)\n","to_snake('userId') == 'user_id' and to_snake('totalAmount') == 'total_amount'","Insert '_' before uppercase letters when i > 0."),
        ("PY19","Easy","Lists","Second largest unique","Return 2nd largest distinct value in <code>nums</code>.","def second_max(nums):\n    pass\n","def second_max(nums):\n    return sorted(set(nums))[-2]\n","second_max([10,20,20,5,15]) == 15","Use sorted(set(nums))[-2]."),
        ("PY20","Easy","Lists","Flatten 1 level","Flatten a list of lists by one level.","def flatten(mat):\n    pass\n","def flatten(mat):\n    return [x for row in mat for x in row]\n","flatten([[1,2],[3],[4,5]]) == [1,2,3,4,5]","Nested list comprehension."),
        ("PY21","Easy","Lists","Remove falsy items","Drop <code>None, 0, '', False</code> while preserving order.","def compact(xs):\n    pass\n","def compact(xs):\n    return [x for x in xs if x]\n","compact([0,1,'',2,None,3]) == [1,2,3]","Filter with if x."),
        ("PY22","Easy","Lists","Cumulative sum","Return running sum list for <code>nums</code>.","def cumsum(nums):\n    pass\n","def cumsum(nums):\n    out=[]; t=0\n    for x in nums: t+=x; out.append(t)\n    return out\n","cumsum([1,2,3,4]) == [1,3,6,10]","Maintain running total t."),
        ("PY23","Medium","Lists","Chunk a list","Split <code>xs</code> into chunks of size <code>k</code>.","def chunks(xs, k):\n    pass\n","def chunks(xs, k):\n    return [xs[i:i+k] for i in range(0, len(xs), k)]\n","chunks([1,2,3,4,5], 2) == [[1,2],[3,4],[5]]","Step range(0, len(xs), k)."),
        ("PY24","Medium","Lists","Rotate list right","Rotate <code>xs</code> right by <code>k</code> steps.","def rotate(xs, k):\n    pass\n","def rotate(xs, k):\n    if not xs: return []\n    k%=len(xs)\n    return xs[-k:]+xs[:-k] if k else xs[:]\n","rotate([1,2,3,4,5], 2) == [4,5,1,2,3]","Use modulo k %= len(xs) then slice."),
        ("PY25","Medium","Lists","Two sum indices","Return pair <code>(i, j)</code> where <code>nums[i]+nums[j]==target</code>.","def two_sum(nums, target):\n    pass\n","def two_sum(nums, target):\n    seen={}\n    for i,x in enumerate(nums):\n        if target-x in seen: return (seen[target-x], i)\n        seen[x]=i\n    return None\n","two_sum([2,7,11,15], 9) == (0, 1)","Store seen value -> index in a dict."),
        ("PY26","Medium","Lists","Move zeroes right","Keep non-zero order, move <code>0</code>s to end.","def move_zeroes(xs):\n    pass\n","def move_zeroes(xs):\n    nz=[x for x in xs if x!=0]\n    return nz+[0]*(len(xs)-len(nz))\n","move_zeroes([0,1,0,3,12]) == [1,3,12,0,0]","Collect non-zeroes and pad zeroes."),
        ("PY27","Medium","Lists","Deduplicate preserving order","Remove duplicates keeping first occurrence.","def dedup(xs):\n    pass\n","def dedup(xs):\n    seen=set(); out=[]\n    for x in xs:\n        if x not in seen: seen.add(x); out.append(x)\n    return out\n","dedup([3,1,3,2,1]) == [3,1,2]","Track seen values in a set."),
        ("PY28","Hard","Lists","Max subarray sum (Kadane)","Return largest contiguous subarray sum.","def max_sub(nums):\n    pass\n","def max_sub(nums):\n    cur=best=nums[0]\n    for x in nums[1:]: cur=max(x,cur+x); best=max(best,cur)\n    return best\n","max_sub([-2,1,-3,4,-1,2,1,-5,4]) == 6","Kadane: cur = max(x, cur + x)."),
        ("PY29","Hard","Lists","Merge overlapping intervals","Merge sorted/unsorted <code>[start, end]</code> intervals.","def merge_iv(ivs):\n    pass\n","def merge_iv(ivs):\n    if not ivs: return []\n    s=sorted(ivs); out=[list(s[0])]\n    for a,b in s[1:]:\n        if a<=out[-1][1]: out[-1][1]=max(out[-1][1],b)\n        else: out.append([a,b])\n    return out\n","merge_iv([[1,3],[2,6],[8,10],[9,12]]) == [[1,6],[8,12]]","Sort by start, extend end when overlapping."),
        ("PY30","Easy","Sets","Common elements","Return sorted intersection of <code>a</code> and <code>b</code>.","def common(a, b):\n    pass\n","def common(a, b):\n    return sorted(set(a) & set(b))\n","common([1,2,3,2],[2,3,4]) == [2,3]","Use set(a) & set(b)."),
        ("PY31","Easy","Sets","Symmetric difference","Return sorted items in exactly one list.","def only_one(a, b):\n    pass\n","def only_one(a, b):\n    return sorted(set(a) ^ set(b))\n","only_one([1,2,3],[2,3,4]) == [1,4]","Use ^ symmetric difference operator."),
        ("PY32","Easy","Sets","Has duplicates","Return <code>True</code> if list contains duplicates.","def has_dupes(xs):\n    pass\n","def has_dupes(xs):\n    return len(xs) != len(set(xs))\n","has_dupes([1,2,1]) is True and has_dupes([1,2,3]) is False","Compare len(xs) and len(set(xs))."),
        ("PY33","Easy","Sets","Missing number 0..n","Find the missing integer in <code>0..n</code>.","def missing_num(nums):\n    pass\n","def missing_num(nums):\n    n=len(nums)\n    return n*(n+1)//2 - sum(nums)\n","missing_num([3,0,1]) == 2","Gauss sum n*(n+1)//2 minus sum(nums)."),
        ("PY34","Easy","Dicts","Merge dicts (right wins)","Merge <code>a</code> and <code>b</code> into a new dict.","def merge_d(a, b):\n    pass\n","def merge_d(a, b):\n    return {**a, **b}\n","merge_d({'x':1,'y':2},{'y':9,'z':3}) == {'x':1,'y':9,'z':3}","Use {**a, **b} or a | b."),
        ("PY35","Easy","Dicts","Key of max value","Return key with highest numeric value.","def max_key(d):\n    pass\n","def max_key(d):\n    return max(d, key=d.get)\n","max_key({'Pune':42,'Mumbai':88,'BLR':76}) == 'Mumbai'","Pass key=d.get to max()."),
        ("PY36","Medium","Dicts","Group strings by length","Map length → list of words.","def group_len(words):\n    pass\n","def group_len(words):\n    out={}\n    for w in words: out.setdefault(len(w),[]).append(w)\n    return out\n","group_len(['ai','ml','cat','dog']) == {2:['ai','ml'],3:['cat','dog']}","Use dict.setdefault(len(w), []).append(w)."),
        ("PY37","Medium","Dicts","Top-K frequent elements","Return <code>k</code> most frequent items in descending order.","def top_k(xs, k):\n    pass\n","def top_k(xs, k):\n    c={}\n    for x in xs: c[x]=c.get(x,0)+1\n    return [x for x,_ in sorted(c.items(), key=lambda kv:(-kv[1],str(kv[0])))[:k]]\n","top_k(['a','b','a','c','a','b'], 2) == ['a','b']","Count frequencies then sort by -count."),
        ("PY38","Medium","Dicts","Group anagrams","Group words that are anagrams into list of sorted lists.","def group_ana(words):\n    pass\n","def group_ana(words):\n    g={}\n    for w in words: g.setdefault(''.join(sorted(w)),[]).append(w)\n    return list(g.values())\n","sorted(len(x) for x in group_ana(['eat','tea','tan','ate','nat','bat'])) == [1,2,3]","Key each word by ''.join(sorted(w))."),
        ("PY39","Medium","Dicts","Dot-path getter","Safely fetch nested dict key <code>'a.b.c'</code>.","def get_path(d, path):\n    pass\n","def get_path(d, path):\n    cur=d\n    for k in path.split('.'):\n        if isinstance(cur,dict) and k in cur: cur=cur[k]\n        else: return None\n    return cur\n","get_path({'a':{'b':{'c':7}}}, 'a.b.c') == 7 and get_path({'a':1}, 'a.b') is None","Loop keys of path.split('.')."),
        ("PY40","Hard","Dicts","LRU-style frequency cache","Count rolling word hits ignoring stopwords set.","def clean_freq(text, stop):\n    pass\n","def clean_freq(text, stop):\n    c={}\n    for w in text.lower().split():\n        if w not in stop: c[w]=c.get(w,0)+1\n    return c\n","clean_freq('The cat and the dog', {'the','and'}) == {'cat':1,'dog':1}","Lowercase, split, skip stop words."),
        ("PY41","Easy","Functions","Fibonacci list","Return first <code>n</code> Fibonacci numbers starting <code>0,1,...</code>.","def fib(n):\n    pass\n","def fib(n):\n    a,b=0,1; out=[]\n    for _ in range(n): out.append(a); a,b=b,a+b\n    return out\n","fib(6) == [0,1,1,2,3,5]","Update a, b = b, a + b."),
        ("PY42","Easy","Functions","Prime checker","Return <code>True</code> if <code>n</code> is prime.","def is_prime(n):\n    pass\n","def is_prime(n):\n    if n<2: return False\n    for i in range(2,int(n**0.5)+1):\n        if n%i==0: return False\n    return True\n","is_prime(13) is True and is_prime(1) is False and is_prime(15) is False","Check divisors up to sqrt(n)."),
        ("PY43","Medium","Functions","Binary search","Return index of <code>target</code> in sorted list, else <code>-1</code>.","def bsearch(nums, target):\n    pass\n","def bsearch(nums, target):\n    lo,hi=0,len(nums)-1\n    while lo<=hi:\n        mid=(lo+hi)//2\n        if nums[mid]==target: return mid\n        if nums[mid]<target: lo=mid+1\n        else: hi=mid-1\n    return -1\n","bsearch([1,3,5,7,9], 7) == 3 and bsearch([1,3,5], 2) == -1","Halve [lo, hi] each step."),
        ("PY44","Medium","Functions","Compose two functions","Return <code>lambda x: f(g(x))</code>.","def compose(f, g):\n    pass\n","def compose(f, g):\n    return lambda x: f(g(x))\n","compose(lambda x:x+1, lambda x:x*2)(5) == 11","Return a lambda calling f(g(x))."),
        ("PY45","Medium","Functions","Memoized climbing stairs","Count ways to climb <code>n</code> steps taking 1 or 2.","def stairs(n):\n    pass\n","def stairs(n):\n    if n<=2: return max(0,n)\n    a,b=1,2\n    for _ in range(3,n+1): a,b=b,a+b\n    return b\n","stairs(5) == 8 and stairs(2) == 2","DP recurrence ways(n) = ways(n-1) + ways(n-2)."),
        ("PY46","Easy","Data Science","Mean of list","Compute arithmetic mean.","def mean_val(xs):\n    pass\n","def mean_val(xs):\n    return sum(xs)/len(xs)\n","mean_val([2,4,6,8]) == 5.0","Divide sum(xs) by len(xs)."),
        ("PY47","Easy","Data Science","Median of list","Compute median (even or odd length).","def median_val(xs):\n    pass\n","def median_val(xs):\n    s=sorted(xs); n=len(s); m=n//2\n    return s[m] if n%2 else (s[m-1]+s[m])/2\n","median_val([3,1,2]) == 2 and median_val([1,2,3,4]) == 2.5","Sort first; average two middle values if even."),
        ("PY48","Medium","Data Science","Dot product","Compute dot product of equal-length vectors.","def dot(a, b):\n    pass\n","def dot(a, b):\n    return sum(x*y for x,y in zip(a,b))\n","dot([1,2,3],[4,5,6]) == 32","sum(x*y for x, y in zip(a, b))."),
        ("PY49","Medium","Data Science","Z-score normalize","Standardize values using population std.","def zscore(xs):\n    pass\n","def zscore(xs):\n    m=sum(xs)/len(xs); sd=(sum((x-m)**2 for x in xs)/len(xs))**0.5\n    return [(x-m)/sd for x in xs]\n","abs(sum(zscore([10,20,30]))) < 1e-6","Subtract mean, divide by std."),
        ("PY50","Medium","Data Science","Moving average","Return sliding average of window <code>k</code>.","def moving_avg(xs, k):\n    pass\n","def moving_avg(xs, k):\n    return [sum(xs[i:i+k])/k for i in range(len(xs)-k+1)]\n","moving_avg([10,20,30,40], 2) == [15.0,25.0,35.0]","Slice xs[i:i+k] from 0 to len(xs)-k."),
        ("PY51","Medium","Data Science","Cosine similarity","Compute cosine similarity of two vectors.","def cos_sim(a, b):\n    pass\n","def cos_sim(a, b):\n    na=sum(x*x for x in a)**0.5; nb=sum(x*x for x in b)**0.5\n    return sum(x*y for x,y in zip(a,b))/(na*nb)\n","abs(cos_sim([1,0],[1,0])-1.0)<1e-6 and abs(cos_sim([1,0],[0,1]))<1e-6","dot(a,b) / (||a|| * ||b||)."),
        ("PY52","Hard","Data Science","Precision & Recall","Compute <code>(precision, recall)</code> from <code>tp, fp, fn</code>.","def prec_rec(tp, fp, fn):\n    pass\n","def prec_rec(tp, fp, fn):\n    p=tp/(tp+fp) if tp+fp else 0.0\n    r=tp/(tp+fn) if tp+fn else 0.0\n    return (p, r)\n","prec_rec(8,2,2) == (0.8, 0.8)","Guard denominators against zero."),
        ("PY53","Medium","OOP","Rectangle area & perimeter","Class <code>Rect(w, h)</code> with <code>area()</code> and <code>perim()</code>.","class Rect:\n    def __init__(self, w, h): self.w, self.h = w, h\n    def area(self): pass\n    def perim(self): pass\n","class Rect:\n    def __init__(self, w, h): self.w, self.h = w, h\n    def area(self): return self.w*self.h\n    def perim(self): return 2*(self.w+self.h)\n","Rect(3,4).area()==12 and Rect(3,4).perim()==14","area = w*h; perim = 2*(w+h)."),
        ("PY54","Medium","OOP","Counter class","Class <code>Tally()</code> with <code>add(k)</code> and <code>get(k)</code>.","class Tally:\n    def __init__(self): self.d = {}\n    def add(self, k): pass\n    def get(self, k): pass\n","class Tally:\n    def __init__(self): self.d = {}\n    def add(self, k): self.d[k]=self.d.get(k,0)+1\n    def get(self, k): return self.d.get(k,0)\n","(lambda t: (t.add('a'), t.add('a'), t.get('a')==2 and t.get('z')==0)[-1])(Tally())","Store counts inside self.d dict."),
        ("PY55","Hard","OOP","Running mean tracker","Class <code>MeanTracker()</code> with <code>push(x)</code> & <code>avg()</code>.","class MeanTracker:\n    def __init__(self): self.s=0.0; self.n=0\n    def push(self, x): pass\n    def avg(self): pass\n","class MeanTracker:\n    def __init__(self): self.s=0.0; self.n=0\n    def push(self, x): self.s+=x; self.n+=1\n    def avg(self): return self.s/self.n if self.n else 0.0\n","(lambda m: (m.push(10), m.push(20), m.avg()==15.0)[-1])(MeanTracker())","Keep running sum self.s and count self.n in O(1) memory.")
    ]
    assert len(specs) == 55
    items = []
    for qid, diff, topic, title, prompt, starter, sol, expr, hint in specs:
        tests = f"def _check():\n    ok = bool({expr})\n    return [[{title!r}, ok]]\n_check()"
        items.append({"id": qid, "diff": diff, "topic": topic, "title": title, "prompt": prompt, "starter": starter, "solution": sol, "tests": tests, "hint": hint})
    return {"py55": {"title": "55-Question Python Interview Drill Bank", "mode": "python", "mountId": "bank-py55", "items": items}}


def build_sql_210():
    cities = ["Pune", "Mumbai", "Bengaluru", "Delhi", "Hyderabad", "Chennai", "Ahmedabad", "Kochi", "Kolkata"]
    cats = ["Groceries", "Beverages", "Electronics", "Fitness"]
    tiers = ["Gold", "Platinum", "Silver", "Bronze"]
    statuses = ["Delivered", "Cancelled", "Returned"]
    pay_methods = ["UPI", "Card", "COD"]
    depts = ["Analytics", "AI", "Leadership"]
    items = []
    idx = 1

    def add(diff, topic, title, prompt, sql, hint, ordered=False):
        nonlocal idx
        items.append({
            "id": f"SQL{idx:03d}", "diff": diff, "topic": topic,
            "title": title, "prompt": prompt,
            "starter": "-- Write your SQLite query here\nSELECT ",
            "solution": sql.strip(), "hint": hint, "ordered": ordered
        })
        idx += 1

    # Group 1: City filters (9)
    for c in cities:
        add("Easy", "WHERE & Filter", f"Customers in {c}", f"List <code>name, tier</code> for customers living in <b>{c}</b>.", f"SELECT name, tier FROM customers WHERE city = '{c}'", f"Use WHERE city = '{c}'.")
    # Group 2: Tier filters (4) + combo (9)
    for t in tiers:
        add("Easy", "WHERE & Filter", f"{t} tier customers", f"Return <code>customer_id, name, city</code> for <b>{t}</b> tier members.", f"SELECT customer_id, name, city FROM customers WHERE tier = '{t}'", f"Filter tier = '{t}'.")
    for c in cities:
        add("Easy", "WHERE & Filter", f"Orders count from {c}", f"Count orders placed by customers in <b>{c}</b>.", f"SELECT COUNT(*) AS cnt FROM orders o JOIN customers c ON o.customer_id = c.customer_id WHERE c.city = '{c}'", "Join orders with customers and filter by city.")
    # Group 3: Categories (4) & price thresholds (10)
    for cat in cats:
        add("Easy", "SELECT & Sort", f"{cat} catalog", f"List <code>product_name, price_inr</code> in category <b>{cat}</b> sorted by price descending.", f"SELECT product_name, price_inr FROM products WHERE category = '{cat}' ORDER BY price_inr DESC", "Filter category and ORDER BY price_inr DESC.", True)
        add("Easy", "Aggregations", f"Average {cat} price", f"Compute average price for <b>{cat}</b> products (rounded to 2 decimals).", f"SELECT ROUND(AVG(price_inr), 2) AS avg_p FROM products WHERE category = '{cat}'", "Use ROUND(AVG(price_inr), 2).")
        add("Easy", "Aggregations", f"Total stock in {cat}", f"Return total stock units for <b>{cat}</b>.", f"SELECT SUM(stock) AS total_stock FROM products WHERE category = '{cat}'", "Use SUM(stock).")
    for thresh in [250, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500]:
        add("Easy", "WHERE & Filter", f"Products above ₹{thresh}", f"List <code>product_name, price_inr</code> with price strictly above <b>₹{thresh}</b>.", f"SELECT product_name, price_inr FROM products WHERE price_inr > {thresh}", f"WHERE price_inr > {thresh}.")
    # Group 4: Status & payment method filters (15)
    for st in statuses:
        add("Easy", "Aggregations", f"Count {st} orders", f"Count orders with status <b>{st}</b>.", f"SELECT COUNT(*) AS n FROM orders WHERE status = '{st}'", f"WHERE status = '{st}'.")
        add("Medium", "Aggregations", f"Gross value of {st} orders", f"Sum <code>qty * price_inr</code> for <b>{st}</b> orders.", f"SELECT ROUND(SUM(o.qty * p.price_inr), 2) AS gross FROM orders o JOIN products p ON o.product_id = p.product_id WHERE o.status = '{st}'", "Join products and multiply qty * price_inr.")
    for pm in pay_methods:
        add("Easy", "WHERE & Filter", f"Orders paid by {pm}", f"List <code>order_id, customer_id, order_date</code> paid via <b>{pm}</b>.", f"SELECT order_id, customer_id, order_date FROM orders WHERE payment_method = '{pm}'", f"WHERE payment_method = '{pm}'.")
        add("Medium", "Aggregations", f"Net revenue via {pm}", f"Calculate net revenue (after discount) for Delivered orders paid by <b>{pm}</b>.", f"SELECT ROUND(SUM(o.qty * p.price_inr * (1 - o.discount_pct/100.0)), 2) AS rev FROM orders o JOIN products p ON o.product_id = p.product_id WHERE o.status = 'Delivered' AND o.payment_method = '{pm}'", "Filter status='Delivered' and payment_method.")
        add("Medium", "Aggregations", f"Avg delivery mins ({pm})", f"Average delivery time for Delivered orders paid by <b>{pm}</b>.", f"SELECT ROUND(AVG(delivery_mins), 2) AS avg_m FROM orders WHERE status = 'Delivered' AND payment_method = '{pm}'", "Use AVG(delivery_mins).")
    # Group 5: Top-N / ORDER BY / LIMIT (12)
    for k in [1, 2, 3, 4, 5, 6]:
        add("Easy", "SELECT & Sort", f"Top {k} priciest products", f"Return the <b>{k}</b> highest-priced products (<code>product_name, price_inr</code>).", f"SELECT product_name, price_inr FROM products ORDER BY price_inr DESC LIMIT {k}", f"ORDER BY price_inr DESC LIMIT {k}.", True)
        add("Easy", "SELECT & Sort", f"{k} slowest delivered orders", f"Return the <b>{k}</b> Delivered orders with highest <code>delivery_mins</code>.", f"SELECT order_id, delivery_mins FROM orders WHERE status='Delivered' ORDER BY delivery_mins DESC LIMIT {k}", f"Filter Delivered, ORDER BY delivery_mins DESC LIMIT {k}.", True)
    # Group 6: DISTINCT, NULL, LIKE, BETWEEN (16)
    add("Easy", "SELECT & Sort", "Distinct customer cities", "List unique cities from <code>customers</code> alphabetically.", "SELECT DISTINCT city FROM customers ORDER BY city", "Use SELECT DISTINCT city.", True)
    add("Easy", "SELECT & Sort", "Distinct states", "List unique states sorted alphabetically.", "SELECT DISTINCT state FROM customers ORDER BY state", "SELECT DISTINCT state.", True)
    add("Easy", "WHERE & Filter", "Customers without referrer", "Find customers where <code>referred_by IS NULL</code>.", "SELECT name, city FROM customers WHERE referred_by IS NULL", "Always use IS NULL, never = NULL.")
    add("Easy", "WHERE & Filter", "Referred customers", "Count customers who were referred by someone.", "SELECT COUNT(*) AS n FROM customers WHERE referred_by IS NOT NULL", "Use IS NOT NULL.")
    add("Easy", "WHERE & Filter", "Orders missing delivery time", "List <code>order_id, status</code> where <code>delivery_mins IS NULL</code>.", "SELECT order_id, status FROM orders WHERE delivery_mins IS NULL", "Filter delivery_mins IS NULL.")
    add("Easy", "WHERE & Filter", "Top-level executives", "Find employees with no manager (<code>manager_id IS NULL</code>).", "SELECT name, role FROM employees WHERE manager_id IS NULL", "manager_id IS NULL.")
    for pref in ["A", "D", "K", "M", "P", "S"]:
        add("Easy", "WHERE & Filter", f"Names starting with {pref}", f"List customer names beginning with <b>'{pref}'</b>.", f"SELECT name FROM customers WHERE name LIKE '{pref}%'", f"Use LIKE '{pref}%'.")
    for d1, d2 in [("2025-09-01","2025-09-07"),("2025-09-08","2025-09-14"),("2025-09-15","2025-09-21"),("2025-09-22","2025-09-30")]:
        add("Easy", "WHERE & Filter", f"Orders {d1[5:]} to {d2[5:]}", f"Count orders placed between <b>{d1}</b> and <b>{d2}</b>.", f"SELECT COUNT(*) AS n FROM orders WHERE order_date BETWEEN '{d1}' AND '{d2}'", "Use BETWEEN with ISO dates.")
    # Group 7: GROUP BY & HAVING (24)
    add("Medium", "GROUP BY & HAVING", "Customers per city", "Count customers in each city.", "SELECT city, COUNT(*) AS cnt FROM customers GROUP BY city", "GROUP BY city.")
    add("Medium", "GROUP BY & HAVING", "Customers per tier", "Count customers per loyalty tier.", "SELECT tier, COUNT(*) AS cnt FROM customers GROUP BY tier", "GROUP BY tier.")
    add("Medium", "GROUP BY & HAVING", "Cities with ≥2 customers", "List cities having at least 2 customers.", "SELECT city, COUNT(*) AS cnt FROM customers GROUP BY city HAVING COUNT(*) >= 2", "Filter aggregates with HAVING.")
    add("Medium", "GROUP BY & HAVING", "Cities with ≥3 customers", "List cities having at least 3 customers.", "SELECT city, COUNT(*) AS cnt FROM customers GROUP BY city HAVING COUNT(*) >= 3", "HAVING COUNT(*) >= 3.")
    add("Medium", "GROUP BY & HAVING", "Revenue per category", "Total Delivered net revenue by product category.", "SELECT p.category, ROUND(SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)),2) AS rev FROM orders o JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY p.category", "GROUP BY p.category.")
    add("Medium", "GROUP BY & HAVING", "Profit per category", "Total Delivered profit <code>(price-cost)*qty</code> by category.", "SELECT p.category, ROUND(SUM(o.qty*(p.price_inr*(1-o.discount_pct/100.0)-p.cost_inr)),2) AS profit FROM orders o JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY p.category", "Subtract cost_inr from discounted price.")
    add("Medium", "GROUP BY & HAVING", "Orders per payment method", "Count orders for each payment method.", "SELECT payment_method, COUNT(*) AS cnt FROM orders GROUP BY payment_method", "GROUP BY payment_method.")
    add("Medium", "GROUP BY & HAVING", "Avg salary per dept", "Average employee salary (Lakh) per department.", "SELECT dept, ROUND(AVG(salary_lakh),2) AS avg_sal FROM employees GROUP BY dept", "GROUP BY dept.")
    add("Medium", "GROUP BY & HAVING", "Headcount per city", "Number of employees in each city.", "SELECT city, COUNT(*) AS hc FROM employees GROUP BY city", "GROUP BY city.")
    add("Medium", "GROUP BY & HAVING", "Payroll per dept", "Sum of salaries per department.", "SELECT dept, SUM(salary_lakh) AS payroll FROM employees GROUP BY dept", "SUM(salary_lakh) GROUP BY dept.")
    for min_o in [2, 3, 4]:
        add("Medium", "GROUP BY & HAVING", f"Customers with ≥{min_o} orders", f"Return <code>customer_id, COUNT(*)</code> for buyers with at least <b>{min_o}</b> orders.", f"SELECT customer_id, COUNT(*) AS cnt FROM orders GROUP BY customer_id HAVING COUNT(*) >= {min_o}", f"GROUP BY customer_id HAVING COUNT(*) >= {min_o}.")
    for min_q in [2, 3, 4, 5]:
        add("Medium", "GROUP BY & HAVING", f"Products selling ≥{min_q} units", f"Find <code>product_id, SUM(qty)</code> with Delivered units ≥ <b>{min_q}</b>.", f"SELECT product_id, SUM(qty) AS units FROM orders WHERE status='Delivered' GROUP BY product_id HAVING SUM(qty) >= {min_q}", f"HAVING SUM(qty) >= {min_q}.")
    for cat in cats:
        add("Medium", "GROUP BY & HAVING", f"Margin % for {cat}", f"Return avg gross margin % <code>(price-cost)/price*100</code> for <b>{cat}</b>.", f"SELECT ROUND(AVG((price_inr-cost_inr)*100.0/price_inr),2) AS margin_pct FROM products WHERE category='{cat}'", "Multiply by 100.0 to avoid integer division.")
    for d in depts:
        add("Medium", "GROUP BY & HAVING", f"Max salary in {d}", f"Find highest salary in department <b>{d}</b>.", f"SELECT MAX(salary_lakh) AS max_sal FROM employees WHERE dept='{d}'", f"WHERE dept='{d}'.")
    # Group 8: CASE WHEN (16)
    add("Medium", "CASE WHEN", "Product price bands", "Label products Budget (<400), Mid (400–999), Premium (≥1000).", "SELECT product_name, CASE WHEN price_inr < 400 THEN 'Budget' WHEN price_inr < 1000 THEN 'Mid' ELSE 'Premium' END AS band FROM products", "Use CASE WHEN ... THEN ... ELSE ... END.")
    add("Medium", "CASE WHEN", "Delivery SLA status", "Label Delivered orders Fast (≤15 min) vs Slow (>15).", "SELECT order_id, CASE WHEN delivery_mins <= 15 THEN 'Fast' ELSE 'Slow' END AS sla FROM orders WHERE status='Delivered'", "Check delivery_mins <= 15.")
    add("Medium", "CASE WHEN", "Discount flag count", "Count discounted vs full-price orders.", "SELECT CASE WHEN discount_pct > 0 THEN 'Discounted' ELSE 'Full Price' END AS flag, COUNT(*) AS cnt FROM orders GROUP BY flag", "Group by the CASE alias.")
    add("Medium", "CASE WHEN", "Success payment rate %", "Compute % of payments with status 'Success'.", "SELECT ROUND(100.0 * SUM(CASE WHEN paid_status='Success' THEN 1 ELSE 0 END)/COUNT(*), 2) AS pct FROM payments", "Use SUM(CASE WHEN ... THEN 1 ELSE 0 END).")
    add("Medium", "CASE WHEN", "Cancellation rate %", "Compute overall order cancellation percentage.", "SELECT ROUND(100.0 * SUM(CASE WHEN status='Cancelled' THEN 1 ELSE 0 END)/COUNT(*), 2) AS cancel_pct FROM orders", "SUM(CASE WHEN status='Cancelled' THEN 1 ELSE 0 END).")
    add("Medium", "CASE WHEN", "UPI share %", "Percentage of all orders paid via UPI.", "SELECT ROUND(100.0 * SUM(CASE WHEN payment_method='UPI' THEN 1 ELSE 0 END)/COUNT(*), 2) AS upi_pct FROM orders", "Conditional sum / COUNT(*).")
    for th in [12, 15, 18, 20, 22]:
        add("Medium", "CASE WHEN", f"On-time rate ≤{th}m", f"% of Delivered orders arriving in ≤ <b>{th}</b> minutes.", f"SELECT ROUND(100.0 * SUM(CASE WHEN delivery_mins <= {th} THEN 1 ELSE 0 END)/COUNT(*), 2) AS ontime_pct FROM orders WHERE status='Delivered'", f"Filter Delivered and check delivery_mins <= {th}.")
    for sal in [15, 20, 25, 30, 35]:
        add("Medium", "CASE WHEN", f"Employees earning ≥{sal}L", f"Count employees with salary ≥ <b>{sal}L</b> vs below.", f"SELECT CASE WHEN salary_lakh >= {sal} THEN 'High' ELSE 'Other' END AS grp, COUNT(*) AS cnt FROM employees GROUP BY grp", f"CASE WHEN salary_lakh >= {sal}.")
    # Group 9: JOINs (22)
    add("Medium", "JOINs", "Customers with zero orders", "Find customers who never placed an order using LEFT JOIN.", "SELECT c.name, c.city FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL", "LEFT JOIN ... WHERE o.order_id IS NULL.")
    add("Medium", "JOINs", "Products never ordered", "List products that have zero orders.", "SELECT p.product_name FROM products p LEFT JOIN orders o ON p.product_id = o.product_id WHERE o.order_id IS NULL", "LEFT JOIN products -> orders.")
    add("Medium", "JOINs", "Order + customer + product", "Return <code>order_id, name, product_name, qty</code> for Delivered orders.", "SELECT o.order_id, c.name, p.product_name, o.qty FROM orders o JOIN customers c ON o.customer_id=c.customer_id JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered'", "Chain two INNER JOINs.")
    add("Medium", "JOINs", "Failed payment orders", "Find customer names & order_id with Failed payments.", "SELECT o.order_id, c.name, pay.amount_inr FROM payments pay JOIN orders o ON pay.order_id=o.order_id JOIN customers c ON o.customer_id=c.customer_id WHERE pay.paid_status='Failed'", "Join payments → orders → customers.")
    add("Medium", "JOINs", "Refunded payments", "Return refunded order IDs & product names.", "SELECT o.order_id, p.product_name, pay.amount_inr FROM payments pay JOIN orders o ON pay.order_id=o.order_id JOIN products p ON o.product_id=p.product_id WHERE pay.paid_status='Refunded'", "Filter paid_status = 'Refunded'.")
    add("Medium", "JOINs", "Employee & manager names", "Self-join employees to show <code>emp, manager</code>.", "SELECT e.name AS emp, m.name AS manager FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id", "LEFT JOIN employees m ON e.manager_id = m.emp_id.")
    add("Medium", "JOINs", "Earn more than manager", "Find employees earning more than their manager.", "SELECT e.name FROM employees e JOIN employees m ON e.manager_id=m.emp_id WHERE e.salary_lakh > m.salary_lakh", "Self-join and compare e.salary_lakh > m.salary_lakh.")
    add("Medium", "JOINs", "Customer referrals list", "Show <code>customer, referrer</code> using self-join.", "SELECT c.name AS customer, r.name AS referrer FROM customers c LEFT JOIN customers r ON c.referred_by = r.customer_id", "LEFT JOIN customers r.")
    add("Medium", "JOINs", "Top referrers count", "Count how many customers each referrer brought in.", "SELECT r.name AS referrer, COUNT(*) AS refs FROM customers c JOIN customers r ON c.referred_by = r.customer_id GROUP BY r.customer_id, r.name", "Self-join + GROUP BY referrer.")
    add("Medium", "JOINs", "Same-city employee pairs", "Find distinct employee pairs living in the same city.", "SELECT e1.name, e2.name, e1.city FROM employees e1 JOIN employees e2 ON e1.city=e2.city AND e1.emp_id < e2.emp_id", "Use e1.emp_id < e2.emp_id to avoid duplicates.")
    for c in cities[:6]:
        add("Medium", "JOINs", f"Spend per tier in {c}", f"Delivered revenue per customer tier inside <b>{c}</b>.", f"SELECT c.tier, ROUND(SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)),2) AS rev FROM orders o JOIN customers c ON o.customer_id=c.customer_id JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' AND c.city='{c}' GROUP BY c.tier", f"Filter c.city='{c}' and GROUP BY c.tier.")
    for st in ["MH", "KA", "TN", "DL", "TS", "GJ"]:
        add("Medium", "JOINs", f"Units sold in state {st}", f"Total Delivered units sold to state <b>{st}</b>.", f"SELECT COALESCE(SUM(o.qty),0) AS units FROM customers c LEFT JOIN orders o ON c.customer_id=o.customer_id AND o.status='Delivered' WHERE c.state='{st}'", f"Use LEFT JOIN with c.state='{st}'.")
    # Group 10: Subqueries & CTEs (22)
    add("Hard", "Subqueries & CTEs", "Products above avg price", "List products priced above the overall average.", "SELECT product_name, price_inr FROM products WHERE price_inr > (SELECT AVG(price_inr) FROM products)", "Compare to scalar subquery (SELECT AVG...).")
    add("Hard", "Subqueries & CTEs", "Employees above company avg", "Return employees earning more than company mean.", "SELECT name, salary_lakh FROM employees WHERE salary_lakh > (SELECT AVG(salary_lakh) FROM employees)", "Scalar subquery.")
    add("Hard", "Subqueries & CTEs", "Employees above dept avg", "Correlated subquery: employees earning above their own dept average.", "SELECT e.name, e.dept, e.salary_lakh FROM employees e WHERE e.salary_lakh > (SELECT AVG(e2.salary_lakh) FROM employees e2 WHERE e2.dept = e.dept)", "Correlate e2.dept = e.dept.")
    add("Hard", "Subqueries & CTEs", "Second highest salary", "Return the 2nd highest distinct employee salary.", "SELECT MAX(salary_lakh) AS sal2 FROM employees WHERE salary_lakh < (SELECT MAX(salary_lakh) FROM employees)", "MAX below the global MAX.")
    add("Hard", "Subqueries & CTEs", "Third highest salary", "Return the 3rd highest distinct salary using OFFSET.", "SELECT DISTINCT salary_lakh FROM employees ORDER BY salary_lakh DESC LIMIT 1 OFFSET 2", "OFFSET 2 skips top two.")
    add("Hard", "Subqueries & CTEs", "Products above cat avg", "Products priced above their own category average.", "SELECT p.product_name, p.category, p.price_inr FROM products p WHERE p.price_inr > (SELECT AVG(p2.price_inr) FROM products p2 WHERE p2.category=p.category)", "Correlated subquery by category.")
    add("Hard", "Subqueries & CTEs", "Buyers of Electronics", "Names of customers who ordered any Electronics item.", "SELECT DISTINCT name FROM customers WHERE customer_id IN (SELECT o.customer_id FROM orders o JOIN products p ON o.product_id=p.product_id WHERE p.category='Electronics')", "Use IN subquery.")
    add("Hard", "Subqueries & CTEs", "Never cancelled customers", "Customers with ≥1 order and zero cancellations.", "SELECT name FROM customers WHERE customer_id IN (SELECT customer_id FROM orders) AND customer_id NOT IN (SELECT customer_id FROM orders WHERE status='Cancelled')", "Combine IN and NOT IN.")
    add("Hard", "Subqueries & CTEs", "CTE: city net revenue", "Use a CTE to return cities with Delivered revenue > ₹2,500.", "WITH city_rev AS (SELECT c.city, SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)) AS rev FROM orders o JOIN customers c ON o.customer_id=c.customer_id JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY c.city) SELECT city, ROUND(rev,2) AS rev FROM city_rev WHERE rev > 2500", "Define city_rev in WITH clause.")
    add("Hard", "Subqueries & CTEs", "CTE: repeat buyers %", "Calculate % of ordering customers who placed ≥2 orders.", "WITH cnts AS (SELECT customer_id, COUNT(*) AS n FROM orders GROUP BY customer_id) SELECT ROUND(100.0*SUM(CASE WHEN n>=2 THEN 1 ELSE 0 END)/COUNT(*),2) AS repeat_pct FROM cnts", "Count orders per customer in CTE first.")
    add("Hard", "Subqueries & CTEs", "CTE: AOV per customer", "Average order value (Delivered) per customer name.", "WITH ov AS (SELECT o.customer_id, o.qty*p.price_inr*(1-o.discount_pct/100.0) AS val FROM orders o JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered') SELECT c.name, ROUND(AVG(ov.val),2) AS aov FROM ov JOIN customers c ON ov.customer_id=c.customer_id GROUP BY c.customer_id, c.name", "Compute order value in CTE, then AVG by customer.")
    for cat in cats:
        add("Hard", "Subqueries & CTEs", f"Cheaper than all {cat}?", f"Find products priced below the cheapest <b>{cat}</b> item.", f"SELECT product_name, price_inr FROM products WHERE price_inr < (SELECT MIN(price_inr) FROM products WHERE category='{cat}')", f"Compare against MIN(price_inr) for {cat}.")
    for mult in [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8]:
        add("Hard", "Subqueries & CTEs", f"High-markup items (≥{mult}× cost)", f"Products with price ≥ <b>{mult}×</b> cost.", f"SELECT product_name, ROUND(price_inr/cost_inr,2) AS mult FROM products WHERE price_inr >= cost_inr * {mult}", f"Compare price_inr >= cost_inr * {mult}.")
    # Group 11: Window & Ranking Functions (24)
    add("Hard", "Window Functions", "Running total of payments", "Cumulative Successful payment amount ordered by <code>paid_at, payment_id</code>.", "SELECT payment_id, amount_inr, ROUND(SUM(amount_inr) OVER (ORDER BY paid_at, payment_id),2) AS running_total FROM payments WHERE paid_status='Success'", "SUM(...) OVER (ORDER BY ...).", True)
    add("Hard", "Window Functions", "3-order moving avg delivery", "3-row trailing moving avg of <code>delivery_mins</code> for Delivered orders.", "SELECT order_id, delivery_mins, ROUND(AVG(delivery_mins) OVER (ORDER BY order_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),2) AS ma3 FROM orders WHERE status='Delivered'", "ROWS BETWEEN 2 PRECEDING AND CURRENT ROW.", True)
    add("Hard", "Window Functions", "Previous order date (LAG)", "Show each customer's order date and previous order date.", "SELECT customer_id, order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS prev_dt FROM orders", "LAG() OVER (PARTITION BY customer_id ...).", True)
    add("Hard", "Window Functions", "Next order date (LEAD)", "Show each customer's next order date using LEAD.", "SELECT customer_id, order_date, LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS next_dt FROM orders", "LEAD() OVER (PARTITION BY ...).", True)
    add("Hard", "Window Functions", "ROW_NUMBER per category", "Rank products inside each category by price desc (no ties).", "SELECT category, product_name, price_inr, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price_inr DESC) AS rn FROM products", "ROW_NUMBER() OVER (PARTITION BY category ...).", True)
    add("Hard", "Window Functions", "RANK salaries by dept", "Rank employees by salary desc inside each dept.", "SELECT dept, name, salary_lakh, RANK() OVER (PARTITION BY dept ORDER BY salary_lakh DESC) AS rnk FROM employees", "RANK() OVER (PARTITION BY dept ...).", True)
    add("Hard", "Window Functions", "DENSE_RANK product prices", "Dense-rank all products by price descending.", "SELECT product_name, price_inr, DENSE_RANK() OVER (ORDER BY price_inr DESC) AS dr FROM products", "DENSE_RANK() skips no rank numbers.", True)
    add("Hard", "Window Functions", "Top 2 per category", "Return the 2 priciest products in every category.", "WITH r AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY category ORDER BY price_inr DESC) AS rn FROM products) SELECT category, product_name, price_inr FROM r WHERE rn <= 2", "Filter ROW_NUMBER() <= 2 via CTE.")
    add("Hard", "Window Functions", "Salary diff vs dept avg", "Show each employee's gap from their dept average salary.", "SELECT name, dept, ROUND(salary_lakh - AVG(salary_lakh) OVER (PARTITION BY dept),2) AS diff FROM employees", "Subtract window AVG(salary_lakh) OVER (PARTITION BY dept).")
    add("Hard", "Window Functions", "Payment % of grand total", "Each Successful payment's % share of total Successful revenue.", "SELECT payment_id, ROUND(amount_inr*100.0/SUM(amount_inr) OVER (),2) AS share_pct FROM payments WHERE paid_status='Success'", "Empty OVER() sums entire result set.")
    add("Hard", "Window Functions", "First order date per customer", "Use FIRST_VALUE to attach each buyer's first order date.", "SELECT order_id, customer_id, FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS first_dt FROM orders", "FIRST_VALUE() OVER (PARTITION BY customer_id ...).")
    add("Hard", "Window Functions", "Days between orders", "Days elapsed since customer's previous order using JULIANDAY.", "WITH d AS (SELECT customer_id, order_date, LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS p_dt FROM orders) SELECT customer_id, order_date, CAST(JULIANDAY(order_date)-JULIANDAY(p_dt) AS INT) AS gap_days FROM d WHERE p_dt IS NOT NULL", "SQLite uses JULIANDAY(a) - JULIANDAY(b).")
    add("Hard", "Window Functions", "Quartile buckets (NTILE 4)", "Assign products into 4 price quartiles.", "SELECT product_name, price_inr, NTILE(4) OVER (ORDER BY price_inr) AS q FROM products", "NTILE(4) OVER (ORDER BY price_inr).")
    add("Hard", "Window Functions", "Tertile buckets (NTILE 3)", "Assign employees into 3 salary tiers.", "SELECT name, salary_lakh, NTILE(3) OVER (ORDER BY salary_lakh) AS tier3 FROM employees", "NTILE(3) OVER (...).")
    add("Hard", "Window Functions", "Highest paid per dept", "Return top earner(s) in every department.", "WITH r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary_lakh DESC) AS dr FROM employees) SELECT dept, name, salary_lakh FROM r WHERE dr=1", "DENSE_RANK() = 1 keeps ties.")
    add("Hard", "Window Functions", "Lowest priced per category", "Return cheapest product(s) per category.", "WITH r AS (SELECT *, DENSE_RANK() OVER (PARTITION BY category ORDER BY price_inr ASC) AS dr FROM products) SELECT category, product_name, price_inr FROM r WHERE dr=1", "ORDER BY price_inr ASC.")
    add("Hard", "Window Functions", "Customer cumulative spend", "Cumulative payment per customer by order_date.", "SELECT o.customer_id, o.order_date, ROUND(SUM(pay.amount_inr) OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id),2) AS cum_spend FROM orders o JOIN payments pay ON o.order_id=pay.order_id WHERE pay.paid_status='Success'", "PARTITION BY customer_id.")
    add("Hard", "Window Functions", "5-order moving sum", "5-row sliding sum of Successful payments.", "SELECT payment_id, ROUND(SUM(amount_inr) OVER (ORDER BY payment_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW),2) AS s5 FROM payments WHERE paid_status='Success'", "4 PRECEDING AND CURRENT ROW.")
    add("Hard", "Window Functions", "Gap to prior payment", "Difference between current and previous Successful payment amount.", "SELECT payment_id, ROUND(amount_inr - LAG(amount_inr) OVER (ORDER BY payment_id),2) AS delta FROM payments WHERE paid_status='Success'", "Subtract LAG(amount_inr).")
    add("Hard", "Window Functions", "Cumulative order count/day", "Daily order count + cumulative orders across September.", "WITH d AS (SELECT order_date, COUNT(*) AS n FROM orders GROUP BY order_date) SELECT order_date, n, SUM(n) OVER (ORDER BY order_date) AS cum_n FROM d", "Aggregate daily first, then window SUM.", True)
    add("Hard", "Window Functions", "Rank cities by revenue", "Rank cities from highest to lowest Delivered revenue.", "WITH cr AS (SELECT c.city, SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)) AS rev FROM orders o JOIN customers c ON o.customer_id=c.customer_id JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY c.city) SELECT city, ROUND(rev,2) AS rev, RANK() OVER (ORDER BY rev DESC) AS rnk FROM cr", "Compute city rev in CTE, then RANK().", True)
    add("Hard", "Window Functions", "Rank buyers by spend", "Rank customers by total Delivered spend descending.", "WITH cs AS (SELECT o.customer_id, SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)) AS spend FROM orders o JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY o.customer_id) SELECT customer_id, ROUND(spend,2) AS spend, RANK() OVER (ORDER BY spend DESC) AS rnk FROM cs", "GROUP BY customer_id then RANK().", True)
    add("Hard", "Window Functions", "Rank products by units", "Rank products by Delivered units sold.", "WITH pu AS (SELECT product_id, SUM(qty) AS units FROM orders WHERE status='Delivered' GROUP BY product_id) SELECT product_id, units, DENSE_RANK() OVER (ORDER BY units DESC) AS dr FROM pu", "DENSE_RANK() by units DESC.", True)
    add("Hard", "Window Functions", "Dept % of company payroll", "Each department's % share of total payroll.", "WITH dp AS (SELECT dept, SUM(salary_lakh) AS sal FROM employees GROUP BY dept) SELECT dept, ROUND(sal*100.0/SUM(sal) OVER (),2) AS share_pct FROM dp", "Use SUM(sal) OVER () as denominator.")
    # Group 12: Recursive CTEs & Business Cases (pad cleanly up to exactly 210!)
    add("Hard", "Recursive CTEs", "Org hierarchy depth", "Use WITH RECURSIVE to list every employee and their depth (VP=0).", "WITH RECURSIVE org(emp_id, name, lvl) AS (SELECT emp_id, name, 0 FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.emp_id, e.name, o.lvl+1 FROM employees e JOIN org o ON e.manager_id=o.emp_id) SELECT emp_id, name, lvl FROM org ORDER BY lvl, emp_id", "Anchor on manager_id IS NULL, recurse on e.manager_id = o.emp_id.", True)
    add("Hard", "Recursive CTEs", "Generate numbers 1..10", "Generate integers 1 through 10 with a recursive CTE.", "WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq WHERE n < 10) SELECT n FROM seq", "Stop recursion with WHERE n < 10.", True)
    add("Hard", "Recursive CTEs", "Referral chain depth", "Compute referral generation depth starting from organic signups (depth 0).", "WITH RECURSIVE ref(customer_id, name, gen) AS (SELECT customer_id, name, 0 FROM customers WHERE referred_by IS NULL UNION ALL SELECT c.customer_id, c.name, r.gen+1 FROM customers c JOIN ref r ON c.referred_by=r.customer_id) SELECT customer_id, name, gen FROM ref ORDER BY gen, customer_id", "Anchor on referred_by IS NULL.", True)
    add("Hard", "Recursive CTEs", "Team under Rahul Mehta", "List all direct and indirect reports under Rahul Mehta (emp_id=2).", "WITH RECURSIVE sub(emp_id, name) AS (SELECT emp_id, name FROM employees WHERE manager_id=2 UNION ALL SELECT e.emp_id, e.name FROM employees e JOIN sub s ON e.manager_id=s.emp_id) SELECT emp_id, name FROM sub", "Start anchor WHERE manager_id = 2.")
    add("Hard", "Recursive CTEs", "Even numbers 2..20", "Generate even integers 2..20 via recursive CTE.", "WITH RECURSIVE ev(n) AS (SELECT 2 UNION ALL SELECT n+2 FROM ev WHERE n < 20) SELECT n FROM ev", "Step by n+2.", True)
    add("Hard", "Business Cases", "Pareto top-3 products share", "What % of Delivered net revenue comes from the top 3 products?", "WITH pr AS (SELECT product_id, SUM(qty*(SELECT price_inr FROM products p WHERE p.product_id=o.product_id)*(1-discount_pct/100.0)) AS rev FROM orders o WHERE status='Delivered' GROUP BY product_id), rk AS (SELECT rev, ROW_NUMBER() OVER (ORDER BY rev DESC) AS rn FROM pr) SELECT ROUND(100.0*SUM(CASE WHEN rn<=3 THEN rev ELSE 0 END)/SUM(rev),2) AS top3_pct FROM rk", "Compute product rev, rank top 3, divide by total.")
    add("Hard", "Business Cases", "Repeat buyer revenue share", "% of Delivered revenue from customers with ≥2 Delivered orders.", "WITH cu AS (SELECT o.customer_id, COUNT(*) AS cnt, SUM(o.qty*p.price_inr*(1-o.discount_pct/100.0)) AS rev FROM orders o JOIN products p ON o.product_id=p.product_id WHERE o.status='Delivered' GROUP BY o.customer_id) SELECT ROUND(100.0*SUM(CASE WHEN cnt>=2 THEN rev ELSE 0 END)/SUM(rev),2) AS repeat_rev_pct FROM cu", "Flag cnt >= 2 in conditional SUM.")
    add("Hard", "Business Cases", "Low-stock alert (<40)", "List products with stock < 40 and units already delivered.", "SELECT p.product_name, p.stock, COALESCE(SUM(CASE WHEN o.status='Delivered' THEN o.qty ELSE 0 END),0) AS sold FROM products p LEFT JOIN orders o ON p.product_id=o.product_id WHERE p.stock < 40 GROUP BY p.product_id, p.product_name, p.stock", "LEFT JOIN orders with stock < 40.")
    add("Hard", "Business Cases", "Fast vs slow avg discount", "Avg discount % for fast (≤15m) vs slow (>15m) Delivered orders.", "SELECT CASE WHEN delivery_mins <= 15 THEN 'Fast' ELSE 'Slow' END AS speed, ROUND(AVG(discount_pct),2) AS avg_disc FROM orders WHERE status='Delivered' GROUP BY speed", "Compare speed buckets.")
    add("Hard", "Business Cases", "Org path string (recursive)", "Full management path string like 'Kavita Rao > Rahul Mehta > ...'.", "WITH RECURSIVE org(emp_id, path) AS (SELECT emp_id, name FROM employees WHERE manager_id IS NULL UNION ALL SELECT e.emp_id, o.path || ' > ' || e.name FROM employees e JOIN org o ON e.manager_id=o.emp_id) SELECT path FROM org", "Concatenate using || in SQLite.")

    # Add targeted business stock/revenue/date variations to reach EXACTLY 210 distinct verified queries
    for qty_min in [2, 3, 4]:
        add("Easy", "WHERE & Filter", f"Orders with qty ≥ {qty_min}", f"Return <code>order_id, product_id, qty</code> with quantity ≥ <b>{qty_min}</b>.", f"SELECT order_id, product_id, qty FROM orders WHERE qty >= {qty_min}", f"WHERE qty >= {qty_min}.")
    for disc in [0, 5, 10, 15]:
        add("Easy", "WHERE & Filter", f"Orders with {disc}% discount", f"Count orders that received exactly <b>{disc}%</b> discount.", f"SELECT COUNT(*) AS n FROM orders WHERE discount_pct = {disc}", f"WHERE discount_pct = {disc}.")
    for stock_max in [30, 50, 75, 100]:
        add("Easy", "WHERE & Filter", f"Products with stock ≤ {stock_max}", f"List <code>product_name, stock</code> with stock ≤ <b>{stock_max}</b>.", f"SELECT product_name, stock FROM products WHERE stock <= {stock_max}", f"WHERE stock <= {stock_max}.")
    for yr in ["2021", "2022", "2023", "2024"]:
        add("Medium", "Business Cases", f"Employees hired in {yr}", f"Return <code>name, role, hire_date</code> hired during <b>{yr}</b>.", f"SELECT name, role, hire_date FROM employees WHERE hire_date LIKE '{yr}%'", f"Filter hire_date LIKE '{yr}%'.")
    for m in ["01", "02", "03", "04", "05", "06", "07", "08"]:
        add("Medium", "Business Cases", f"Signups in 2025-{m}", f"Count customers who signed up in month <b>2025-{m}</b>.", f"SELECT COUNT(*) AS n FROM customers WHERE signup_date LIKE '2025-{m}%'", f"Use LIKE '2025-{m}%'.")
    for k in [1, 2, 3, 4, 5, 6]:
        add("Medium", "Business Cases", f"Bottom {k} slowest-selling stock", f"Return the <b>{k}</b> highest-stock products (capital tied up).", f"SELECT product_name, stock, ROUND(stock*cost_inr,2) AS tied_cap FROM products ORDER BY tied_cap DESC LIMIT {k}", f"Multiply stock * cost_inr and LIMIT {k}.", True)
    for k in [1, 2, 3, 4, 5]:
        add("Medium", "Business Cases", f"Top {k} high-value Delivered orders", f"Return top <b>{k}</b> Delivered orders by payment amount.", f"SELECT o.order_id, pay.amount_inr FROM orders o JOIN payments pay ON o.order_id=pay.order_id WHERE o.status='Delivered' ORDER BY pay.amount_inr DESC LIMIT {k}", f"ORDER BY pay.amount_inr DESC LIMIT {k}.", True)
    # Trim or top up cleanly to 210
    while len(items) < 210:
        d = len(items) - 180
        add("Medium", "Business Cases", f"Products priced under ₹{350 + d*40}", f"Count products with <code>price_inr &lt; {350 + d*40}</code>.", f"SELECT COUNT(*) AS n FROM products WHERE price_inr < {350 + d*40}", f"Filter price_inr < {350 + d*40}.")
    items = items[:210]
    assert len(items) == 210, f"Expected 210, got {len(items)}"
    return {"sql210": {"title": "210-Question SQL Interview Drill Bank (Real SQLite)", "mode": "sql", "prelude": "qc_db", "mountId": "bank-sql210", "items": items}}


def verify_all(py_banks, sql_banks):
    # Verify all 55 Python drills
    for it in py_banks["py55"]["items"]:
        ns = {}
        exec(compile(it["solution"], it["id"], "exec"), ns)
        lines = it["tests"].strip().splitlines()
        exec(compile("\n".join(lines[:-1]), it["id"]+"_t", "exec"), ns)
        res = eval(compile(lines[-1], it["id"]+"_e", "eval"), ns)
        assert all(x[1] for x in res), f"FAILED {it['id']}: {res}"
    # Verify all 210 SQL drills
    db_code = open(QC_DB, encoding="utf-8").read()
    ns = {}
    exec(compile(db_code, "qc_db", "exec"), ns)
    con = ns["__con__"]
    for it in sql_banks["sql210"]["items"]:
        cur = con.execute(it["solution"])
        _ = cur.fetchall()
    print(f"VERIFIED: {len(py_banks['py55']['items'])} Python drills + {len(sql_banks['sql210']['items'])} SQLite drills passed!")


def main():
    py_banks = build_python_55()
    sql_banks = build_sql_210()
    verify_all(py_banks, sql_banks)

    p13_out = os.path.join(ROOT, "courses-src", "modules", "phase-01", "p01-3-modules-venv-oop-projects", "banks.json")
    os.makedirs(os.path.dirname(p13_out), exist_ok=True)
    with open(p13_out, "w", encoding="utf-8") as f:
        json.dump(py_banks, f, ensure_ascii=False, indent=2)

    p33_out = os.path.join(ROOT, "courses-src", "modules", "phase-03", "p03-3-sql-advanced-cases", "banks.json")
    os.makedirs(os.path.dirname(p33_out), exist_ok=True)
    with open(p33_out, "w", encoding="utf-8") as f:
        json.dump(sql_banks, f, ensure_ascii=False, indent=2)
    print(f"Wrote {p13_out} and {p33_out}")


if __name__ == "__main__":
    main()
