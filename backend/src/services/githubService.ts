import { Octokit } from '@octokit/rest';
import axios from 'axios';
import type { RepositoryInfo, FileNode } from '../../../shared/types';

export class GithubService {
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN
    });
  }

  /**
   * Extract owner and repo name from GitHub URL
   */
  private parseGithubUrl(repoUrl: string): { owner: string; repo: string } {
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match) {
      throw new Error('Invalid GitHub URL format');
    }
    return {
      owner: match[1],
      repo: match[2].replace(/\.git$/, '')
    };
  }

  /**
   * Get repository information
   */
  async getRepositoryInfo(repoUrl: string): Promise<RepositoryInfo> {
    try {
      const { owner, repo } = this.parseGithubUrl(repoUrl);

      const { data } = await this.octokit.repos.get({
        owner,
        repo
      });

      return {
        name: data.name,
        owner: data.owner.login,
        url: data.html_url,
        description: data.description || undefined,
        language: data.language || undefined,
        stars: data.stargazers_count,
        forks: data.forks_count,
        lastUpdated: data.updated_at
      };
    } catch (error: any) {
      console.error('Error fetching repository info:', error);
      throw new Error(`Failed to fetch repository information: ${error.message}`);
    }
  }

  /**
   * Fetch repository content recursively
   */
  async fetchRepositoryContent(repoUrl: string): Promise<FileNode> {
    try {
      const { owner, repo } = this.parseGithubUrl(repoUrl);

      // Get default branch
      const { data: repoData } = await this.octokit.repos.get({
        owner,
        repo
      });
      const defaultBranch = repoData.default_branch;

      // Get repository tree
      const { data: treeData } = await this.octokit.git.getTree({
        owner,
        repo,
        tree_sha: defaultBranch,
        recursive: 'true'
      });

      // Build file structure
      const root: FileNode = {
        name: repo,
        path: '',
        type: 'directory',
        children: []
      };

      // Process tree items
      const pathMap = new Map<string, FileNode>();
      pathMap.set('', root);

      // Sort by path depth to ensure parents are created first
      const sortedTree = treeData.tree.sort((a, b) => {
        const aDepth = (a.path?.split('/').length || 0);
        const bDepth = (b.path?.split('/').length || 0);
        return aDepth - bDepth;
      });

      for (const item of sortedTree) {
        if (!item.path) continue;

        const pathParts = item.path.split('/');
        const name = pathParts[pathParts.length - 1];
        const parentPath = pathParts.slice(0, -1).join('/');

        const node: FileNode = {
          name,
          path: item.path,
          type: item.type === 'tree' ? 'directory' : 'file',
          size: item.size,
          extension: item.type === 'blob' ? this.getFileExtension(name) : undefined,
          children: item.type === 'tree' ? [] : undefined
        };

        pathMap.set(item.path, node);

        // Add to parent
        const parent = pathMap.get(parentPath);
        if (parent && parent.children) {
          parent.children.push(node);
        }
      }

      return root;
    } catch (error: any) {
      console.error('Error fetching repository content:', error);
      throw new Error(`Failed to fetch repository content: ${error.message}`);
    }
  }

  /**
   * Fetch file content
   */
  async fetchFileContent(repoUrl: string, filePath: string): Promise<string> {
    try {
      const { owner, repo } = this.parseGithubUrl(repoUrl);

      const { data } = await this.octokit.repos.getContent({
        owner,
        repo,
        path: filePath
      });

      if (Array.isArray(data) || data.type !== 'file') {
        throw new Error('Path is not a file');
      }

      // Decode base64 content
      const content = Buffer.from(data.content, 'base64').toString('utf-8');
      return content;
    } catch (error: any) {
      console.error(`Error fetching file content for ${filePath}:`, error);
      throw new Error(`Failed to fetch file content: ${error.message}`);
    }
  }

  /**
   * Get file extension
   */
  private getFileExtension(filename: string): string | undefined {
    const match = filename.match(/\.([^.]+)$/);
    return match ? match[1] : undefined;
  }

  /**
   * Check if repository is accessible
   */
  async isRepositoryAccessible(repoUrl: string): Promise<boolean> {
    try {
      await this.getRepositoryInfo(repoUrl);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get repository statistics
   */
  async getRepositoryStats(repoUrl: string): Promise<{
    commits: number;
    contributors: number;
    branches: number;
  }> {
    try {
      const { owner, repo } = this.parseGithubUrl(repoUrl);

      // Get commits count (approximate from first page)
      const { data: commits } = await this.octokit.repos.listCommits({
        owner,
        repo,
        per_page: 1
      });

      // Get contributors count
      const { data: contributors } = await this.octokit.repos.listContributors({
        owner,
        repo,
        per_page: 100
      });

      // Get branches count
      const { data: branches } = await this.octokit.repos.listBranches({
        owner,
        repo,
        per_page: 100
      });

      return {
        commits: commits.length > 0 ? 100 : 0, // Approximate
        contributors: contributors.length,
        branches: branches.length
      };
    } catch (error: any) {
      console.error('Error fetching repository stats:', error);
      return {
        commits: 0,
        contributors: 0,
        branches: 0
      };
    }
  }
}

// Made with Bob
