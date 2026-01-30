#!/usr/bin/env python3
"""
Python Code Analyzer
Uses AST (Abstract Syntax Tree) to detect code patterns
"""

import ast
import sys
import json


class CodeAnalyzer(ast.NodeVisitor):
    def __init__(self):
        self.metrics = {
            # Loop detection
            'hasForLoop': False,
            'hasWhileLoop': False,
            'hasListComprehension': False,
            
            # Conditional detection
            'hasIfStatement': False,
            'hasTernary': False,
            
            # Function detection
            'hasFunctionDef': False,
            'hasLambda': False,
            'hasAsyncFunction': False,
            
            # OOP detection
            'hasClass': False,
            'hasInit': False,
            'hasInheritance': False,
            
            # Built-in functions/methods
            'usesListMethods': [],
            'usesDictMethods': [],
            
            # Complexity metrics
            'complexity': 1,  # Base complexity
            'numFunctions': 0,
            'numClasses': 0,
            'numLoops': 0,
            'numConditionals': 0,
            
            # Python-specific
            'usesDecorators': False,
            'usesGenerators': False,
            'usesContextManager': False,
            'usesExceptionHandling': False,
            'usesListSlicing': False,
            'usesDictComprehension': False,
            'usesSetComprehension': False,
        }
    
    def visit_For(self, node):
        self.metrics['hasForLoop'] = True
        self.metrics['numLoops'] += 1
        self.metrics['complexity'] += 1
        self.generic_visit(node)
    
    def visit_While(self, node):
        self.metrics['hasWhileLoop'] = True
        self.metrics['numLoops'] += 1
        self.metrics['complexity'] += 1
        self.generic_visit(node)
    
    def visit_ListComp(self, node):
        self.metrics['hasListComprehension'] = True
        self.generic_visit(node)
    
    def visit_DictComp(self, node):
        self.metrics['usesDictComprehension'] = True
        self.generic_visit(node)
    
    def visit_SetComp(self, node):
        self.metrics['usesSetComprehension'] = True
        self.generic_visit(node)
    
    def visit_If(self, node):
        self.metrics['hasIfStatement'] = True
        self.metrics['numConditionals'] += 1
        self.metrics['complexity'] += 1
        self.generic_visit(node)
    
    def visit_IfExp(self, node):
        self.metrics['hasTernary'] = True
        self.metrics['complexity'] += 1
        self.generic_visit(node)
    
    def visit_FunctionDef(self, node):
        self.metrics['hasFunctionDef'] = True
        self.metrics['numFunctions'] += 1
        
        # Check for __init__ method
        if node.name == '__init__':
            self.metrics['hasInit'] = True
        
        # Check for decorators
        if node.decorator_list:
            self.metrics['usesDecorators'] = True
        
        self.generic_visit(node)
    
    def visit_AsyncFunctionDef(self, node):
        self.metrics['hasFunctionDef'] = True
        self.metrics['hasAsyncFunction'] = True
        self.metrics['numFunctions'] += 1
        self.generic_visit(node)
    
    def visit_Lambda(self, node):
        self.metrics['hasLambda'] = True
        self.generic_visit(node)
    
    def visit_ClassDef(self, node):
        self.metrics['hasClass'] = True
        self.metrics['numClasses'] += 1
        
        # Check for inheritance
        if node.bases:
            self.metrics['hasInheritance'] = True
        
        self.generic_visit(node)
    
    def visit_Yield(self, node):
        self.metrics['usesGenerators'] = True
        self.generic_visit(node)
    
    def visit_YieldFrom(self, node):
        self.metrics['usesGenerators'] = True
        self.generic_visit(node)
    
    def visit_With(self, node):
        self.metrics['usesContextManager'] = True
        self.generic_visit(node)
    
    def visit_Try(self, node):
        self.metrics['usesExceptionHandling'] = True
        self.generic_visit(node)
    
    def visit_Subscript(self, node):
        # Detect slicing
        if isinstance(node.slice, ast.Slice):
            self.metrics['usesListSlicing'] = True
        self.generic_visit(node)
    
    def visit_Call(self, node):
        # Detect list methods
        if isinstance(node.func, ast.Attribute):
            method_name = node.func.attr
            
            # List methods
            if method_name in ['append', 'extend', 'insert', 'remove', 'pop', 'sort', 'reverse']:
                if method_name not in self.metrics['usesListMethods']:
                    self.metrics['usesListMethods'].append(method_name)
            
            # Dict methods
            if method_name in ['get', 'keys', 'values', 'items', 'update', 'pop']:
                if method_name not in self.metrics['usesDictMethods']:
                    self.metrics['usesDictMethods'].append(method_name)
        
        self.generic_visit(node)


def analyze_code(file_path):
    """Analyze Python code and return metrics"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            code = f.read()
        
        # Parse code into AST
        tree = ast.parse(code)
        
        # Analyze
        analyzer = CodeAnalyzer()
        analyzer.visit(tree)
        
        # Calculate LOC
        loc = len([line for line in code.split('\n') if line.strip() and not line.strip().startswith('#')])
        analyzer.metrics['loc'] = loc
        
        return {
            'success': True,
            'filePath': file_path,
            'metrics': analyzer.metrics
        }
    
    except Exception as e:
        return {
            'success': False,
            'filePath': file_path,
            'error': str(e)
        }


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python python-analyzer.py <file.py>', file=sys.stderr)
        sys.exit(1)
    
    file_path = sys.argv[1]
    result = analyze_code(file_path)
    print(json.dumps(result, indent=2))
